# AgriLink — Deployment Guide

## 1. Local Multi-Gateway Development Deployment

1. **Install Graftcode Gateway (`gg`)**:
   - Windows: `powershell -ExecutionPolicy Bypass -File scripts/setup-gateway.ps1`
   - Linux/macOS: `bash scripts/setup-gateway.sh`
2. **Configure `.env` and `frontend/.env.local`**:
   - Set `GC_PROJECT_KEY` (format: `username:jwt_token`).
   - Set WebSocket URLs:
     - `GRAFT_PRODUCE_WS=ws://localhost:8080/ws`
     - `GRAFT_BUYER_WS=ws://localhost:8082/ws`
     - `GRAFT_ORDER_WS=ws://localhost:8084/ws`
     - `GRAFT_INSIGHTS_WS=ws://localhost:8086/ws`
3. **Start all 4 independent services**:
   ```bash
   npm run gateways
   ```
4. **Build and launch Next.js in production mode**:
   ```bash
   npm --prefix frontend run build
   npm --prefix frontend run start
   ```

---

## 2. Containerized / Cloud Microservice Deployment

Each service under `services/` is self-contained and can be deployed into its own container using Graftcode Gateway:

```dockerfile
FROM node:22-slim
WORKDIR /usr/app
COPY . /usr/app/
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://grft.dev/get/gg | sh && \
    dpkg -i gg.deb && rm gg.deb
EXPOSE 8080
CMD ["gg", "--runtime", "nodejs", "--modules", "/usr/app", "--port", "8080", "--projectKey", "${GC_PROJECT_KEY}"]
```

When deploying services on separate hosts or container networks:
1. Update `GRAFT_PRODUCE_WS`, `GRAFT_BUYER_WS`, `GRAFT_ORDER_WS`, and `GRAFT_INSIGHTS_WS` in the Next.js environment (`wss://<service-host>/ws`).
2. Update `GRAFT_PRODUCE_WS` in `order-service` container env and `GRAFT_PRODUCE_WS` + `GRAFT_BUYER_WS` in `price-insights-service` container env so B2B Graft calls route across the cluster.
3. Mount a shared persistent volume at `/usr/app/data` (or swap `db.js` adapters for PostgreSQL/MongoDB) if deploying across replicas.
