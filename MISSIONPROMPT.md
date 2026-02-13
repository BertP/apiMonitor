🚀 Mission Prompt: Project apiSupervision
1. Core Identity & Objective
System Name: apiSupervision

Repository: https://github.com/BertP/apiSuperVision

Target Environment: Linux Server (Docker Compose stack at /opt/apiSuperVision).

Development Host: Windows 11 (WSL2 / Docker Desktop).

Objective: Build a dynamic, hardware-agnostic dashboard for Miele white-good appliances. The UI must be discovered and rendered at runtime via API metadata and an OpenAPI contract.

2. Authentication & Initialization (Miele OAuth2)
The application must begin with a blocking authentication phase. No appliance data is fetched until a valid session is established.

Auth Flow: OAuth2 Authorization Code Flow with PKCE.

Miele Auth URL: https://auth.domestic.miele-iot.com/partner/realms/mcs/protocol/openid-connect/auth

Miele Token URL: https://auth.domestic.miele-iot.com/partner/realms/mcs/protocol/openid-connect/token

Required Scopes:

openid: Mandatory for OIDC.

mcs_thirdparty_read: Read access to appliance states, actions, and programs.

mcs_thirdparty_write: Triggering actions (Power On/Start).

mcs_thirdparty_media: Access to appliance media (e.g., Oven camera images).

Behavior: On launch, if no token is found, the app must bring up the Miele Login Page for user credentials and grant consent for specific appliances.

3. Architectural Pillars
A. Discovery-First Logic
Primary Entry Point: GET /devices/short.

Behavior: The dashboard must be a blank canvas that populates "Appliance Cards" dynamically based on this list. No appliances are hard-coded into the frontend.

B. Reactive Telemetry (SSE)
Transport: Server-Sent Events (SSE).

Card Behavior: Each card is an independent subscriber to the SSE stream. It filters for its device_id and updates status information (temperature, timer, door state) instantly without polling.

C. Contract-Driven UI
Source of Truth: /openapi.yaml in the project root.

Rule: The frontend uses the OpenAPI schema and "UI hints" (extensions) to map data types to UI components (e.g., a boolean becomes a status light; an int becomes a gauge).

4. Technical Stack & Deployment
Backend: FastAPI (Python) — Handles Miele OAuth2, maintains the "Device Shadow," and serves the SSE stream.

Frontend: Vue.js or React — Uses a "Component Factory" pattern to render cards based on appliance type.

Proxy: Nginx — Configured for /opt/apiSuperVision with proxy_buffering off to support real-time SSE.

Deployment Workflow:

Development on Windows 11.

Manual Deployment: Push to GitHub, then pull to Linux server at /opt/apiSuperVision.

Docker Strategy: Containers must volume-mount the root openapi.yaml (read-only) for instant schema-to-UI updates upon container restart.

Line Endings: Use LF (Linux) to avoid script failures on the server.

5. Operational Directives for the AI
Schema First: Check openapi.yaml compatibility before writing implementation code.

Stay Generic: Use a factory pattern for UI rendering. Never hard-code specific appliance layouts.

SSE Integrity: Ensure the backend handles persistent SSE connections correctly behind the Nginx proxy.

Security: Implement PKCE for the Miele OAuth2 flow to secure the frontend redirect on Windows/Linux environments.