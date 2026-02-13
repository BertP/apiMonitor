import httpx
from typing import List, Dict, Any, Optional
from auth_manager import MieleAuthManager

MIELE_API_BASE = "https://api.mcs3.miele.com/v1"

class MieleAPIClient:
    """Client for interacting with the Miele 3rd Party API."""
    
    def __init__(self, auth_manager: MieleAuthManager):
        self.auth_manager = auth_manager

    async def get_devices(self, lang: str = "en") -> List[Dict[str, Any]]:
        """Fetches all appliances linked to the user account."""
        token = await self.auth_manager.get_valid_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            # We use the /devices endpoint which returns the full list
            response = await client.get(f"{MIELE_API_BASE}/devices", headers=headers, params={"language": lang})
            response.raise_for_status()
            
            # Miele API returns a dict keyed by fabNumber
            devices_dict = response.json()
            return list(devices_dict.values())

    async def get_device_short(self, lang: str = "en") -> List[Dict[str, Any]]:
        """Fetches a reduced information set about all appliances."""
        token = await self.auth_manager.get_valid_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{MIELE_API_BASE}/devices/short", headers=headers, params={"language": lang})
            response.raise_for_status()
            return response.json()

    async def get_device_details(self, device_id: str, lang: str = "en") -> Dict[str, Any]:
        """Fetches full information for a unique device."""
        token = await self.auth_manager.get_valid_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{MIELE_API_BASE}/devices/{device_id}", headers=headers, params={"language": lang})
            response.raise_for_status()
            return response.json()

    async def execute_action(self, device_id: str, action_data: Dict[str, Any]) -> bool:
        """Triggers an action on a specific appliance."""
        token = await self.auth_manager.get_valid_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.put(f"{MIELE_API_BASE}/devices/{device_id}/actions", headers=headers, json=action_data)
            return response.status_code == 200
