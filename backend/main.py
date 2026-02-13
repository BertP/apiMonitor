import asyncio
import json
import yaml
import os
import random
from pathlib import Path
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from sse_starlette.sse import EventSourceResponse
from pydantic_settings import BaseSettings

from auth_manager import MieleAuthManager
from miele_client import MieleAPIClient

class Settings(BaseSettings):
    oauth2_client_id: str = ""
    oauth2_client_secret: str = ""
    redirect_uri: str = "http://localhost:8000/auth/callback"
    mock_mode: bool = True
    openapi_path: str = "../openapi.yaml"

    class Config:
        env_file = ".env"

settings = Settings()

app = FastAPI(title="apiSuperVision Backend")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Auth and Client instances
auth_manager = MieleAuthManager(
    client_id=settings.oauth2_client_id,
    client_secret=settings.oauth2_client_secret,
    redirect_uri=settings.redirect_uri
)
miele_client = MieleAPIClient(auth_manager)

# Device Shadow State
device_shadow: Dict[str, Dict[str, Any]] = {}

def map_miele_to_shadow(miele_device: Dict[str, Any]) -> Dict[str, Any]:
    """Maps Miele API response to our internal shadow structure."""
    ident = miele_device.get("ident", {})
    state = miele_device.get("state", {})
    
    return {
        "fabNumber": ident.get("deviceIdentLabel", {}).get("fabNumber"),
        "state": state.get("status", {}).get("value_localized", "Unknown"),
        "type": ident.get("type", {}).get("value_localized", "Unknown"),
        "deviceName": ident.get("deviceName", "") or f"{ident.get('type', {}).get('value_localized')} {ident.get('deviceIdentLabel', {}).get('fabNumber')[-4:]}",
        "telemetry": state  # Pass the whole state for dynamic component mapping
    }

async def update_shadow_loop():
    """Background task to sync hardware state from Miele Cloud or Mock."""
    while True:
        try:
            if settings.mock_mode or not auth_manager.token_data:
                # Use mock data if not authenticated or explicitly in mock mode
                if not device_shadow:
                    print("Shadow: Initializing mock data")
                    # Initial mock population
                    device_shadow["12345678"] = {
                        "fabNumber": "12345678", "state": "In use", "type": "Washing Machine",
                        "deviceName": "Mock Washer", "telemetry": {"remainingTime": [0, 45], "progress": 25}
                    }
                else:
                    # Minor mock updates
                    washer = device_shadow.get("12345678")
                    if washer:
                        # Cycle progress for visible SSE sync testing
                        new_progress = washer["telemetry"]["progress"] + 5
                        if new_progress > 100: new_progress = 0
                        washer["telemetry"]["progress"] = new_progress
                        print(f"Shadow: Mock update - Progress {new_progress}%")
            else:
                # Real Miele Sync
                print("Shadow: Syncing with Miele Cloud...")
                devices = await miele_client.get_devices()
                print(f"Shadow: Found {len(devices)} devices")
                for dev in devices:
                    shadow_dev = map_miele_to_shadow(dev)
                    device_shadow[shadow_dev["fabNumber"]] = shadow_dev
                    
        except Exception as e:
            print(f"Shadow update error: {e}")
            
        await asyncio.sleep(10 if not settings.mock_mode else 5)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(update_shadow_loop())

@app.get("/")
async def root():
    return {
        "status": "online",
        "authenticated": auth_manager.token_data is not None,
        "mock_mode": settings.mock_mode
    }

@app.get("/auth/url")
async def get_auth_url():
    state = secrets.token_urlsafe(16)
    url = auth_manager.get_auth_url(state)
    return {"url": url}

@app.get("/auth/login")
async def login():
    state = secrets.token_urlsafe(16)
    auth_url = auth_manager.get_auth_url(state)
    return RedirectResponse(auth_url)

@app.get("/auth/callback")
async def auth_callback(code: str, state: str):
    try:
        await auth_manager.exchange_code_for_token(code, state)
        # Redirect back to frontend
        return RedirectResponse("http://localhost:5173/?auth=success")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/devices/short")
async def get_devices_short():
    if not settings.mock_mode and not auth_manager.token_data:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    return [
        {
            "fabNumber": d["fabNumber"],
            "state": d["state"],
            "type": d["type"],
            "deviceName": d["deviceName"],
            "details": f"/devices/{d['fabNumber']}"
        }
        for d in device_shadow.values()
    ]

@app.get("/events")
async def sse_events(request: Request):
    async def event_generator():
        while True:
            if await request.is_disconnected():
                break

            yield {
                "event": "message",
                "id": str(random.randint(1000, 9999)),
                "retry": 15000,
                "data": json.dumps(list(device_shadow.values()))
            }
            await asyncio.sleep(2)

    return EventSourceResponse(event_generator())

if __name__ == "__main__":
    import uvicorn
    import secrets
    uvicorn.run(app, host="0.0.0.0", port=8000)
