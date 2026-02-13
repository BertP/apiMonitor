import secrets
import hashlib
import base64
import os
import httpx
from typing import Dict, Any, Optional
from datetime import datetime, timedelta

MIELE_AUTH_URL = "https://auth.domestic.miele-iot.com/partner/realms/mcs/protocol/openid-connect/auth"
MIELE_TOKEN_URL = "https://auth.domestic.miele-iot.com/partner/realms/mcs/protocol/openid-connect/token"

class PKCEManager:
    """Manages PKCE code verifiers and challenges."""
    
    @staticmethod
    def generate_verifier(length: int = 64) -> str:
        """Generates a high-entropy cryptographic random string."""
        return secrets.token_urlsafe(length)[:128]

    @staticmethod
    def generate_challenge(verifier: str) -> str:
        """Generates a code challenge from a verifier using S256."""
        sha256_hash = hashlib.sha256(verifier.encode('ascii')).digest()
        # base64url encoding without padding as per PKCE spec
        return base64.urlsafe_b64encode(sha256_hash).decode('ascii').rstrip('=')

class MieleAuthManager:
    """Handles OAuth2 Authorization Code Flow with PKCE for Miele."""
    
    def __init__(self, client_id: str, client_secret: str, redirect_uri: str):
        self.client_id = client_id
        self.client_secret = client_secret
        self.redirect_uri = redirect_uri
        
        # In-memory storage for demonstration (should be persistent or session-based)
        self.token_data: Optional[Dict[str, Any]] = None
        self.expiry_time: Optional[datetime] = None
        
        # Temp storage for PKCE verifiers (keyed by state)
        self.verifiers: Dict[str, str] = {}

    def get_auth_url(self, state: str) -> str:
        """Constructs the Miele Authorization URL with PKCE."""
        verifier = PKCEManager.generate_verifier()
        challenge = PKCEManager.generate_challenge(verifier)
        self.verifiers[state] = verifier
        
        params = {
            "client_id": self.client_id,
            "redirect_uri": self.redirect_uri,
            "response_type": "code",
            "scope": "openid mcs_thirdparty_read mcs_thirdparty_write mcs_thirdparty_media",
            "state": state,
            "code_challenge": challenge,
            "code_challenge_method": "S256"
        }
        
        query_string = "&".join([f"{k}={v}" for k, v in params.items()])
        return f"{MIELE_AUTH_URL}?{query_string}"

    async def exchange_code_for_token(self, code: str, state: str) -> Dict[str, Any]:
        """Exchanges the authorization code for an access token using PKCE verifier."""
        verifier = self.verifiers.pop(state, None)
        if not verifier:
            raise ValueError("Invalid or expired state/verifier")
            
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": self.redirect_uri,
            "code_verifier": verifier
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(MIELE_TOKEN_URL, data=data)
            response.raise_for_status()
            self.token_data = response.json()
            
            # Set expiry
            expires_in = self.token_data.get("expires_in", 3600)
            self.expiry_time = datetime.now() + timedelta(seconds=expires_in)
            
            return self.token_data

    async def get_valid_token(self) -> str:
        """Returns a valid access token, refreshing it if necessary."""
        if not self.token_data:
            raise ValueError("User not authenticated")
            
        # Refresh if expiring soon (within 5 mins)
        if self.expiry_time and datetime.now() > (self.expiry_time - timedelta(minutes=5)):
            await self.refresh_token()
            
        return self.token_data["access_token"]

    async def refresh_token(self):
        """Refreshes the access token using the refresh token."""
        refresh_token = self.token_data.get("refresh_token")
        if not refresh_token:
            raise ValueError("No refresh token available")
            
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "grant_type": "refresh_token",
            "refresh_token": refresh_token
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(MIELE_TOKEN_URL, data=data)
            response.raise_for_status()
            self.token_data = response.json()
            
            expires_in = self.token_data.get("expires_in", 3600)
            self.expiry_time = datetime.now() + timedelta(seconds=expires_in)
