# AgriLink — Testing & Verification Report

## 1. Automated Distributed E2E Test Suite

**Test File**: `tests/e2e-graftcode-test.js`  
**Command**: `npm run test:e2e` (while `npm run gateways` is running)

All 10 test assertions execute **live WebSocket RPC calls** through the official `@graft/npm-*@1.0.2` packages against the 4 running Graftcode Gateway processes (no mocks or local stubs):

| # | Test Scenario | Microservices Exercised | Transport | Status |
|---|---|---|---|---|
| 1 | Farmer profile registration & lookup | `ProduceService` | `ws://localhost:8080/ws` | PASS |
| 2 | Produce listing creation | `ProduceService` | `ws://localhost:8080/ws` | PASS |
| 3 | Listing updates (variety, price, stock delta) | `ProduceService` | `ws://localhost:8080/ws` | PASS |
| 4 | Buyer company registration & search | `BuyerService` | `ws://localhost:8082/ws` | PASS |
| 5 | Bulk demand registration & pre-harvest matching | `BuyerService` | `ws://localhost:8082/ws` | PASS |
| 6 | Remote produce availability validation (valid + over-stock rejection) | `OrderService` → `ProduceService` | `:8084` → `:8080` | PASS |
| 7 | Order creation, remote stock reservation & delivery fulfillment | `OrderService` → `ProduceService` | `:8084` → `:8080` | PASS |
| 8 | Order cancellation & remote stock restoration | `OrderService` → `ProduceService` | `:8084` → `:8080` | PASS |
| 9 | Simulated price comparison, live averages, B2B trends & AI pricing | `PriceInsightsService` → `ProduceService` + `BuyerService` | `:8086` → `:8080` & `:8082` | PASS |
| 10 | Disk persistence across `data/*.json` | All 4 Services | Local Atomic FS | PASS |

The test suite automatically snapshots `data/*.json` before executing mutations and restores the clean seeded demo state in a `finally` block.

---

## 2. Next.js Production Build Verification

**Command**: `npm --prefix frontend run build`

Verifies:
- Zero TypeScript compilation errors across Server Actions (`src/app/actions/marketplace.ts`), Graftconfig (`src/graft/config.ts`), and all UI components.
- Clean ESLint validation (`next/core-web-vitals` + `@typescript-eslint`).
- `serverExternalPackages` bundling exclusion for `hypertube-nodejs-sdk` and `@graft/npm-*`.

---

## 3. Manual UI & Gateway Verification Checklist

1. Start all 4 gateways: `npm run gateways`
2. Start Next.js: `npm run dev:frontend`
3. Visit `http://localhost:3000`:
   - Confirm header pill displays **4/4 Gateways Live**.
   - Switch languages (`English`, `हिन्दी`, `मराठी`, `ਪੰਜਾਬੀ`) in the header dropdown.
   - In **Farmer Dashboard**, click **AI Price & Buyer Match Check** and publish a produce listing.
   - In **Demand-First Board**, post a new buyer requirement and verify it appears immediately.
   - In **Marketplace**, click **Buy Direct / Reserve**, click **Verify Remotely** inside the modal, and place an order.
   - In **Orders & Tracking**, execute the **Live Backend-to-Backend Graftcode Verification** probe, dispatch an order (`IN_TRANSIT`), and confirm delivery (`DELIVERED`) to observe `ProduceService` reserved stock finalize.
   - In **Price Insights**, verify the **Simulated Market Benchmark Disclosure** banner and live Supply vs. Demand metrics.
   - In **Graftcode Mesh**, click **Ping All 4 Gateways** and inspect Graftcode Vision links (`http://localhost:8080`, `8082`, `8084`, `8086`).
