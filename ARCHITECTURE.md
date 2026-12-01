# AgriLink — Graftcode Distributed Architecture

## 1. Architectural Overview (Zero-REST Service Mesh)

AgriLink eliminates manual REST APIs, GraphQL resolvers, OpenAPI schemas, and custom HTTP client wrappers. Instead, each microservice is authored as a clean JavaScript module exporting a static class facade, hosted independently on **Graftcode Gateway (`gg` v1.5.2)**, and consumed across process boundaries using official generated **`@graft/npm-*`** packages over the **Hypertube** binary WebSocket protocol.

```text
+-------------------------------------------------------------------------+
|                    Next.js 15 Frontend (Port 3000)                      |
|   App Router + Server Actions (frontend/src/app/actions/marketplace.ts) |
|   Centralized GraftConfig (frontend/src/graft/config.ts)                |
+--------+------------------+-------------------+------------------+------+
         |                  |                   |                  |
   ws://:8080/ws      ws://:8082/ws       ws://:8084/ws      ws://:8086/ws
   (@graft/npm-       (@graft/npm-        (@graft/npm-       (@graft/npm-
    produce-service)   buyer-service)      order-service)     price-insights-service)
         |                  |                   |                  |
         v                  v                   v                  v
+----------------+  +---------------+  +----------------+  +----------------------+
| ProduceService |  | BuyerService  |  | OrderService   |  | PriceInsightsService |
| gg :8080/8081  |  | gg :8082/8083 |  | gg :8084/8085  |  | gg :8086/8087        |
+-------+--------+  +-------+-------+  +---+------------+  +---+--------------+---+
        ^                   ^              |                   |              |
        |                   |              | B2B Graft Call    | B2B Graft    | B2B Graft
        |                   |              | ws://:8080/ws     | ws://:8080   | ws://:8082
        +-------------------+--------------+-------------------+              |
                            +-------------------------------------------------+
```

---

## 2. Microservice Boundaries & Contracts

### 1. Produce Service (`services/produce-service`, `@graft/npm-produce-service@1.0.2`)
- **Gateway Endpoint**: `ws://localhost:8080/ws` (Vision UI: `http://localhost:8080`)
- **Persistence**: `data/produce.json`, `data/farmers.json`
- **Public Contract**:
  - `registerFarmer(farmerJson)`, `getFarmerProfile(id)`, `listFarmers(filtersJson)`
  - `createProduce(listingJson)`, `updateProduce(id, updateJson)`, `getProduce(id)`, `listProduce(filtersJson)`
  - `manageQuantity(id, deltaKg)`, `managePrice(id, newPricePerKg)`, `manageAvailability(id, newStatus)`
  - `validateAndReserveProduce(id, quantityKg)` *(Invoked remotely by OrderService)*
  - `releaseOrFulfillProduce(id, quantityKg, fulfill)` *(Invoked remotely by OrderService)*
  - `getProduceStats()` *(Invoked remotely by PriceInsightsService)*

### 2. Buyer Service (`services/buyer-service`, `@graft/npm-buyer-service@1.0.2`)
- **Gateway Endpoint**: `ws://localhost:8082/ws` (Vision UI: `http://localhost:8082`)
- **Persistence**: `data/buyers.json`, `data/demands.json`
- **Public Contract**:
  - `registerBuyer(buyerJson)`, `getBuyerProfile(id)`, `updateBuyerProfile(id, updateJson)`, `searchBuyers(query, businessType, state)`
  - `createDemand(demandJson)`, `getDemand(id)`, `listDemands(filtersJson)`, `updateDemandStatus(id, newStatus)`
  - `findMatchingDemandsForProduce(cropName, quantityKg, pricePerKg, grade)`
  - `getBuyerStats()` *(Invoked remotely by PriceInsightsService)*

### 3. Order Service (`services/order-service`, `@graft/npm-order-service@1.0.2`)
- **Gateway Endpoint**: `ws://localhost:8084/ws` (Vision UI: `http://localhost:8084`)
- **Persistence**: `data/orders.json`
- **Remote Dependency**: `@graft/npm-produce-service@1.0.2` configured in `services/order-service/produce-client.js` with `GraftConfig.host = "ws://localhost:8080/ws"`.
- **Public Contract**:
  - `validateProduceAvailabilityRemotely(produceId, quantityKg)` — Performs remote validation probe on `ProduceService` and releases temporary lock.
  - `createOrder(orderJson)` — Remotely validates and atomically reserves stock in `ProduceService` before creating the `ESCROW_LOCKED` order.
  - `getOrder(id)`, `listOrders(filtersJson)`, `getOrderStats()`
  - `updateOrderStatus(id, newStatus, trackingNotes)` — Triggers remote `releaseOrFulfillProduce` on `ProduceService` when transitioning to `DELIVERED` (permanent deduction) or `CANCELLED` (stock restoration).

### 4. Price Insights Service (`services/price-insights-service`, `@graft/npm-price-insights-service@1.0.2`)
- **Gateway Endpoint**: `ws://localhost:8086/ws` (Vision UI: `http://localhost:8086`)
- **Persistence**: `data/insights.json`
- **Remote Dependencies**: `@graft/npm-produce-service@1.0.2` (`ws://localhost:8080/ws`) and `@graft/npm-buyer-service@1.0.2` (`ws://localhost:8082/ws`) configured in `services/price-insights-service/remote-clients.js`.
- **Public Contract**:
  - `getMarketPriceComparison(cropName)` — Returns simulated APMC & terminal benchmarks clearly flagged with `isSimulated: true` and `dataSource: "SIMULATED_AGMARKNET_DATA"`.
  - `calculateAveragePrices()` — Fetches live produce listings remotely from `ProduceService` to calculate real platform averages vs. simulated mandi rates.
  - `analyzeDemandTrends()` — Queries both `ProduceService` and `BuyerService` remotely via Graftcode to compute live supply/demand ratios and crop-level surplus/shortage advisories.
  - `getDemoSummaries()`
  - `getFarmerPricingRecommendation(cropName, grade, quantityKg)`

---

## 3. GraftConfig Modes & Serialization Design

In `frontend/src/graft/config.ts`:
- `ProduceGraftConfig` and `BuyerGraftConfig` use `stateless = true` (single-round-trip pass-by-value execution for synchronous static methods).
- `OrderGraftConfig` and `InsightsGraftConfig` use `stateless = false` so Hypertube cleanly awaits server-side `async` Promises (`createOrder`, `validateProduceAvailabilityRemotely`, `updateOrderStatus`, `calculateAveragePrices`, `analyzeDemandTrends`) that perform nested remote B2B Graftcode calls.
- All public method parameters use primitive types (`string`, `number`, `boolean`) and return JSON-serialized `string` payloads, ensuring zero `InvocationContext` object leaks and full cross-runtime compatibility across Node.js, .NET, Python, Java, Ruby, and PHP grafts.
