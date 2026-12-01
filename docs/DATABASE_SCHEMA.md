# AgriLink — Database Schema & Persistence Reference

AgriLink uses atomic temporary-write-and-rename JSON persistence under `data/` so each microservice owns its bounded domain tables with zero shared-file write races and automatic seeding on first startup.

## 1. `farmers.json` (Owned by Produce Service)
- `id` (`string`): Unique farmer ID (e.g., `frm-101`)
- `name` (`string`): Farmer full name
- `phone` (`string`): Contact phone number
- `village`, `district`, `state`, `mandi` (`string`): Farm & nearest APMC location
- `farmSizeAcres` (`number`): Land holding size
- `primaryCrops` (`string[]`): Primary cultivated crops
- `organicCertified` (`boolean`): Organic certification flag
- `verified` (`boolean`), `rating` (`number`), `createdAt` (`ISO-8601 string`)

## 2. `produce.json` (Owned by Produce Service)
- `id` (`string`): Produce listing ID (e.g., `prod-101`)
- `farmerId`, `farmerName`, `farmerPhone` (`string`)
- `cropName`, `category`, `variety`, `qualityGrade` (`string`)
- `quantityKg` (`number`): Total listed harvest quantity
- `availableKg` (`number`): Unreserved quantity open for immediate purchase
- `reservedKg` (`number`): Quantity locked by active `CONFIRMED` / `IN_TRANSIT` orders
- `pricePerKg` (`number`): Farmer asking price in INR
- `minOrderKg` (`number`): Minimum order quantity
- `harvestDate` (`YYYY-MM-DD`), `harvestStatus` (`READY_TO_SHIP | HARVESTING_SOON | STANDING_CROP`)
- `locationState`, `locationMandi` (`string`)
- `organicCertified` (`boolean`)
- `availabilityStatus` (`AVAILABLE | RESERVED | SOLD_OUT | HARVESTED`)
- `description` (`string`), `createdAt`, `updatedAt` (`ISO-8601 string`)

## 3. `buyers.json` (Owned by Buyer Service)
- `id` (`string`): Buyer profile ID (e.g., `byr-201`)
- `companyName`, `contactPerson`, `email`, `phone` (`string`)
- `businessType` (`string`): e.g., `Food Processor & Manufacturer`, `Modern Retail Chain`
- `categoryInterest` (`string[]`)
- `gstNumber`, `address`, `city`, `state`, `deliveryPincode` (`string`)
- `verified` (`boolean`), `rating` (`number`), `ordersCount` (`number`), `createdAt` (`ISO-8601 string`)

## 4. `demands.json` (Owned by Buyer Service)
- `id` (`string`): Demand record ID (e.g., `dmd-301`)
- `buyerId`, `buyerName` (`string`)
- `cropName` (`string`)
- `requiredQuantityKg` (`number`)
- `targetPricePerKg`, `maxPricePerKg` (`number`)
- `deliveryDeadline` (`YYYY-MM-DD`)
- `preferredGrade`, `deliveryState`, `notes` (`string`)
- `status` (`OPEN | MATCHED | FULFILLED | EXPIRED`)
- `matchedVolumeKg` (`number`), `createdAt` (`ISO-8601 string`)

## 5. `orders.json` (Owned by Order Service)
- `id` (`string`), `orderNumber` (`string`, e.g., `AGRI-2026-8801`)
- `buyerId`, `buyerName`, `buyerPhone` (`string`)
- `farmerId`, `farmerName`, `farmerPhone` (`string`)
- `produceId`, `cropName` (`string`)
- `quantityKg`, `unitPrice`, `totalAmount` (`number`)
- `status` (`PENDING | CONFIRMED | IN_TRANSIT | DELIVERED | CANCELLED`)
- `paymentStatus` (`ESCROW_LOCKED | PAYMENT_RELEASED | REFUNDED`)
- `deliveryAddress`, `deliveryState`, `trackingStage` (`string`)
- `trackingUpdates` (`Array<{ stage, timestamp, notes }>`)
- `remoteInvocationDetails` (`{ provider, channel, package, host, timestamp }`)
- `createdAt`, `updatedAt` (`ISO-8601 string`)

## 6. `insights.json` (Owned by Price Insights Service)
- `cropName`, `category` (`string`)
- `isSimulated` (`boolean`: `true`), `dataSource` (`SIMULATED_AGMARKNET_BENCHMARK`), `disclaimer` (`string`)
- `localMandiAvgPrice`, `agriLinkDirectAvgPrice`, `wholesaleTerminalPrice` (`number`)
- `farmerAdvantagePercent`, `priceTrendWeeklyPercent` (`string`)
- `volatilityIndex`, `demandIndex` (`string`)
- `historicalTrend30Days` (`number[]`)
