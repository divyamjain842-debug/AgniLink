# AgriLink — Distributed Farmer & Buyer Marketplace (PS21)

**AgriLink** is a farmer-first digital agricultural marketplace built on an integration-free distributed microservices architecture using **Graftcode Gateway** and **Hypertube binary WebSocket RPC**, with a **Next.js 15 + TypeScript + Tailwind CSS** web platform.

Instead of building boilerplate REST controllers, GraphQL schemas, or hand-written fetch SDKs, all 4 independent backend microservices expose plain JavaScript class interfaces hosted on separate **Graftcode Gateway** instances (`gg`), and communicate with both the Next.js frontend and each other via official generated **`@graft/npm-*`** packages.

---

## Key Capabilities

- **4 Independent Microservices** running in isolated Graftcode Gateway runtimes:
  1. **Produce Service** (`ws://localhost:8080/ws`, Vision `http://localhost:8080`) — Farmer profiles, produce listings, inventory/price/availability management, atomic stock reservation & fulfillment.
  2. **Buyer Service** (`ws://localhost:8082/ws`, Vision `http://localhost:8082`) — Buyer onboarding, verified directory search, bulk procurement requirements, and pre-harvest buyer matching.
  3. **Order Service** (`ws://localhost:8084/ws`, Vision `http://localhost:8084`) — Order lifecycle, escrow locking/release, tracking timeline, and **remote Graftcode validation** against `ProduceService`.
  4. **Price Insights Service** (`ws://localhost:8086/ws`, Vision `http://localhost:8086`) — Simulated APMC mandi price benchmarks (explicitly labeled), AI-assisted farmer price guidance, and **live cross-service supply vs. demand analytics** pulled remotely from `ProduceService` and `BuyerService`.
- **Farmer-First Marketplace UI**:
  - Multilingual switcher (`English`, `हिन्दी`, `मराठी`, `ਪੰਜਾਬੀ`)
  - Large touch-friendly controls & high-contrast typography
  - Marketplace discovery with search, category, state, and organic filters
  - Farmer Dashboard with AI-assisted pricing & instant pre-harvest buyer matches
  - Demand-First Procurement Board & Verified Buyer Directory
  - Orders & Escrow Tracking with live Remote Graftcode Validation Tester
  - Price Insights & Supply-Demand Analytics Dashboard
  - Graftcode Mesh Inspector with live gateway health & Vision links

---

## Project Structure

```text
AgniLink/
├── data/                               # JSON database persistence (auto-seeded)
│   ├── farmers.json
│   ├── produce.json
│   ├── buyers.json
│   ├── demands.json
│   ├── orders.json
│   └── insights.json
├── services/
│   ├── produce-service/                # Port 8080 (WS + Vision)
│   ├── buyer-service/                  # Port 8082 (WS + Vision)
│   ├── order-service/                  # Port 8084 -> calls @graft/npm-produce-service
│   └── price-insights-service/         # Port 8086 -> calls @graft/npm-produce-service & buyer-service
├── frontend/                           # Next.js 15 + TypeScript + Tailwind + Lucide
│   ├── src/graft/config.ts             # GraftConfig endpoints for all 4 services
│   ├── src/app/actions/marketplace.ts  # Server Actions invoking @graft/npm-* packages
│   ├── src/components/                 # Marketplace, Farmer, Buyer, Orders, Insights, Mesh UI
│   └── src/lib/i18n.ts                 # Multilingual dictionary (en, hi, mr, pa)
├── scripts/
│   ├── setup-gateway.ps1 / .sh         # Downloads official Graftcode Gateway (gg)
│   └── start-gateways.js               # Launches all 4 independent Graftcode Gateways
├── tests/
│   └── e2e-graftcode-test.js           # 10-suite live WebSocket E2E test suite
├── ARCHITECTURE.md                     # Deep-dive Graftcode architecture & call flows
├── DEPLOYMENT.md                       # Local & production deployment guide
├── TESTING.md                          # Test plan & verified E2E execution report
├── docs/DATABASE_SCHEMA.md             # Persistence schema reference
├── .env.example                        # Environment configuration template
└── package.json                        # Root workspace scripts
```

---

## Quick Start

### 1. Prerequisites
- **Node.js** `20+` (verified on `v26.13.0`; Graftcode Gateway embeds Node.js `22.18`)
- **npm** `10+`
- **Graftcode Gateway (`gg`)** binary

### 2. Configure Environment
Copy `.env.example` to `.env` (and `frontend/.env.local`) and set your `GC_PROJECT_KEY`:
```bash
cp .env.example .env
```

### 3. Download Graftcode Gateway (`gg`)
**Windows (PowerShell):**
```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-gateway.ps1
```
**Linux / macOS:**
```bash
bash scripts/setup-gateway.sh
```

### 4. Install Dependencies
```bash
npm --prefix services/order-service install
npm --prefix services/price-insights-service install
npm --prefix frontend install
```
*(Note: `.npmrc` files are already configured for the `@graft` project registry `https://grft.dev/01a22db2-d4d7-744c-98d1-7251ae0289ea__graftcode`.)*

### 5. Start All 4 Graftcode Gateway Microservices
```bash
npm run gateways
```
Verify all 4 services are up:
- Produce Service: `ws://localhost:8080/ws` | Vision: `http://localhost:8080`
- Buyer Service: `ws://localhost:8082/ws` | Vision: `http://localhost:8082`
- Order Service: `ws://localhost:8084/ws` | Vision: `http://localhost:8084`
- Price Insights Service: `ws://localhost:8086/ws` | Vision: `http://localhost:8086`

### 6. Start the Next.js Frontend
In a second terminal:
```bash
npm run dev:frontend
```
Open **[http://localhost:3000](http://localhost:3000)**.

### 7. Run Distributed E2E Verification
With `npm run gateways` running:
```bash
npm run test:e2e
```
