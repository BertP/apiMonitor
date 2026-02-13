# Deployment Guide: apiSuperVision 🌍

This guide details the procedure for deploying **apiSuperVision** to a production Linux server (Ubuntu/Linux Server).

## 🏗️ Target Environment
- **Target Path:** `/opt/apiSuperVision`
- **OS:** Linux (Ubuntu recommended)
- **Engine:** Docker & Docker Compose

## 📦 Deployment Steps

### 1. Register with Miele 3rd Party API
Register your application at the [Miele 3rd Party API portal](https://www.miele.com/developer/) to obtain your `Client ID` and `Client Secret`. Ensure your `Redirect URI` is set to `http://localhost:8000/auth/callback` (or your production equivalent).

### 2. Configure Environment
Create a `backend/.env` file on the target server:
```env
OAUTH2_CLIENT_ID=your_id
OAUTH2_CLIENT_SECRET=your_secret
REDIRECT_URI=http://your-domain.com/api/auth/callback
MOCK_MODE=FALSE
```

### 3. Deploy Stack
```bash
docker-compose up -d --build
```
The dashboard is now accessible on port **80**.

## 🛡️ Nginx Gateway
The architecture uses a custom Nginx configuration (`frontend/nginx.conf`) optimized for:
- **SPA Routing**: Handles `try_files` for React Router support.
- **SSE Connection Longevity**: Disables `proxy_buffering` and increases timeouts specifically for the `/api/events` endpoint.
- **API Proxying**: Routes all `/api/` traffic to the upstream FastAPI service.

## 🔄 Dynamic Contract Synchronization
The architecture uses a volume mount for the `openapi.yaml` file. This allows you to update the API contract without rebuilds:

1. Update `/opt/apiSuperVision/openapi.yaml`.
2. Restart the API service: `docker-compose restart api`.

## ⚙️ CI/CD Strategy
- Manual pushes for source sync (SCP/Git).
- The `docker-compose.yml` ensures that identical contract logic is applied to both the UI Component Factory and the FastAPI backend validators.

---
**Production Path Reference:** `/opt/apiSuperVision`
