# apiSuperVision 🚀

A dynamic, hardware-agnostic dashboard for Miele IoT appliances (washers, fridges, dishwashers, etc.).

## 🌟 The Vision
Traditional dashboards are often hard-coded for specific appliance types. **apiSuperVision** breaks this mold by using a **Contract-Driven UI**. The dashboard discovers appliances at runtime and dynamically generates the appropriate control interfaces using a component factory guided by the project's `openapi.yaml`.

## 🛠️ Tech Stack
- **Backend:** FastAPI (Python) - optimized for Server-Sent Events (SSE).
- **Frontend:** React + Vite + TypeScript - featuring a dynamic Component Factory.
- **Auth**: OAuth 2.0 + PKCE for secure Miele Cloud access.
- **Design**: Premium Glassmorphism with a Mobile-First approach.
- **Infrastructure:** Docker & Docker Compose with Nginx SSE optimization.

## 🚀 Quick Start (Local Development)

### 1. Requirements
- Node.js (v20+)
- Python (3.11+)
- Miele 3rd Party API Credentials

### 2. Configuration
Create a `backend/.env` file:
```env
OAUTH2_CLIENT_ID=your_id
OAUTH2_CLIENT_SECRET=your_secret
REDIRECT_URI=http://localhost:8000/auth/callback
MOCK_MODE=FALSE
```

### 3. Run the Full Stack
```bash
docker-compose up --build
```
The dashboard will be available at [http://localhost](http://localhost).

## 📐 Architecture
- **OAuth2 + PKCE**: Securely authenticates with Miele's official login page then handles token exchange on the backend.
- **Discovery First:** The dashboard calls `GET /api/devices/short` on startup. No devices are hard-coded.
- **Dynamic Sorting**: Active telemetry is prioritized; "Off" devices are automatically sorted to the bottom.
- **Device Shadow:** The backend maintains the global state of the fleet, serving consistent telemetry via SSE.
- **Component Factory:** React components are dynamically mapped to `appliance_type` metadata provided by the API.

## 📄 License
This project follows the **Miele 3rd Party API License and Terms of Use**.

---
*Created for [apiMonitor](https://github.com/BertP/apiMonitor) - Dynamic IoT Monitoring.*
