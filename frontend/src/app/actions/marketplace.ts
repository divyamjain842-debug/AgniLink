"use server";

import {
  ensureGraftConfigured,
  parseGraftPayload,
  ProduceService,
  BuyerService,
  OrderService,
  PriceInsightsService,
  GRAFT_ENDPOINTS,
} from "@/graft/config";
import type {
  FarmerProfile,
  ProduceListing,
  BuyerProfile,
  DemandRecord,
  DemandMatch,
  OrderRecord,
  MarketPriceSummary,
  DemandTrendsReport,
  PricingRecommendation,
  GatewayHealthStatus,
} from "@/types/marketplace";

// ---------------------------------------------------------------------------
// Produce & Farmer Service Actions (via @graft/npm-produce-service -> :8080)
// ---------------------------------------------------------------------------

export async function getProduceListingsAction(filters?: {
  cropName?: string;
  category?: string;
  locationState?: string;
  availabilityStatus?: string;
  organicOnly?: boolean;
}): Promise<ProduceListing[]> {
  ensureGraftConfigured();
  const raw = await ProduceService.listProduce(JSON.stringify(filters || {}));
  return parseGraftPayload<ProduceListing[]>(raw);
}

export async function createProduceListingAction(payload: {
  farmerId?: string;
  farmerName: string;
  farmerPhone: string;
  cropName: string;
  category: string;
  variety: string;
  quantityKg: number;
  pricePerKg: number;
  minOrderKg: number;
  harvestDate: string;
  harvestStatus: string;
  locationState: string;
  locationMandi: string;
  organicCertified: boolean;
  qualityGrade: string;
  description: string;
}): Promise<ProduceListing> {
  ensureGraftConfigured();
  const raw = await ProduceService.createProduce(JSON.stringify(payload));
  return parseGraftPayload<ProduceListing>(raw);
}

export async function updateProduceListingAction(
  id: string,
  updateData: Partial<ProduceListing>
): Promise<ProduceListing> {
  ensureGraftConfigured();
  const raw = await ProduceService.updateProduce(id, JSON.stringify(updateData));
  return parseGraftPayload<ProduceListing>(raw);
}

export async function manageProducePriceAction(
  id: string,
  newPricePerKg: number
): Promise<ProduceListing> {
  ensureGraftConfigured();
  const raw = await ProduceService.managePrice(id, Number(newPricePerKg));
  return parseGraftPayload<ProduceListing>(raw);
}

export async function manageProduceQuantityAction(
  id: string,
  deltaKg: number
): Promise<ProduceListing> {
  ensureGraftConfigured();
  const raw = await ProduceService.manageQuantity(id, Number(deltaKg));
  return parseGraftPayload<ProduceListing>(raw);
}

export async function manageProduceAvailabilityAction(
  id: string,
  newStatus: string
): Promise<ProduceListing> {
  ensureGraftConfigured();
  const raw = await ProduceService.manageAvailability(id, newStatus);
  return parseGraftPayload<ProduceListing>(raw);
}

export async function getFarmersAction(): Promise<FarmerProfile[]> {
  ensureGraftConfigured();
  const raw = await ProduceService.listFarmers("{}");
  return parseGraftPayload<FarmerProfile[]>(raw);
}

export async function registerFarmerAction(payload: {
  name: string;
  phone: string;
  village: string;
  district: string;
  state: string;
  mandi: string;
  farmSizeAcres: number;
  organicCertified: boolean;
}): Promise<FarmerProfile> {
  ensureGraftConfigured();
  const raw = await ProduceService.registerFarmer(JSON.stringify(payload));
  return parseGraftPayload<FarmerProfile>(raw);
}

export async function getProduceStatsAction() {
  ensureGraftConfigured();
  const raw = await ProduceService.getProduceStats();
  return parseGraftPayload<{
    totalFarmers: number;
    totalListings: number;
    totalVolumeKg: number;
    availableVolumeKg: number;
    totalValueInr: number;
    topCrops: Array<{ crop: string; volumeKg: number }>;
    stateBreakdown: Record<string, number>;
  }>(raw);
}

// ---------------------------------------------------------------------------
// Buyer & Demand Service Actions (via @graft/npm-buyer-service -> :8082)
// ---------------------------------------------------------------------------

export async function searchBuyersAction(
  query = "",
  businessType = "All",
  state = "All"
): Promise<BuyerProfile[]> {
  ensureGraftConfigured();
  const raw = await BuyerService.searchBuyers(query, businessType, state);
  return parseGraftPayload<BuyerProfile[]>(raw);
}

export async function registerBuyerAction(payload: {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  businessType: string;
  gstNumber: string;
  city: string;
  state: string;
  deliveryPincode: string;
}): Promise<BuyerProfile> {
  ensureGraftConfigured();
  const raw = await BuyerService.registerBuyer(JSON.stringify(payload));
  return parseGraftPayload<BuyerProfile>(raw);
}

export async function getDemandsAction(filters?: {
  cropName?: string;
  status?: string;
  buyerId?: string;
}): Promise<DemandRecord[]> {
  ensureGraftConfigured();
  const raw = await BuyerService.listDemands(JSON.stringify(filters || {}));
  return parseGraftPayload<DemandRecord[]>(raw);
}

export async function createDemandAction(payload: {
  buyerId: string;
  buyerName: string;
  cropName: string;
  requiredQuantityKg: number;
  targetPricePerKg: number;
  maxPricePerKg: number;
  deliveryDeadline: string;
  preferredGrade: string;
  deliveryState: string;
  notes: string;
}): Promise<DemandRecord> {
  ensureGraftConfigured();
  const raw = await BuyerService.createDemand(JSON.stringify(payload));
  return parseGraftPayload<DemandRecord>(raw);
}

export async function findMatchingDemandsAction(
  cropName: string,
  quantityKg: number,
  pricePerKg: number,
  grade = "Grade A"
): Promise<DemandMatch[]> {
  ensureGraftConfigured();
  const raw = await BuyerService.findMatchingDemandsForProduce(
    cropName,
    Number(quantityKg),
    Number(pricePerKg),
    grade
  );
  return parseGraftPayload<DemandMatch[]>(raw);
}

export async function getBuyerStatsAction() {
  ensureGraftConfigured();
  const raw = await BuyerService.getBuyerStats();
  return parseGraftPayload<{
    totalBuyers: number;
    verifiedBuyers: number;
    totalDemands: number;
    openDemands: number;
    totalDemandVolumeKg: number;
    totalDemandValueInr: number;
    topDemandedCrops: Array<{ crop: string; volumeKg: number }>;
  }>(raw);
}

// ---------------------------------------------------------------------------
// Order Service Actions (via @graft/npm-order-service -> :8084 -> Produce :8080)
// ---------------------------------------------------------------------------

export async function getOrdersAction(filters?: {
  buyerId?: string;
  farmerId?: string;
  status?: string;
}): Promise<OrderRecord[]> {
  ensureGraftConfigured();
  const raw = await OrderService.listOrders(JSON.stringify(filters || {}));
  return parseGraftPayload<OrderRecord[]>(raw);
}

export async function validateProduceRemotelyAction(
  produceId: string,
  quantityKg: number
) {
  ensureGraftConfigured();
  const raw = await OrderService.validateProduceAvailabilityRemotely(
    produceId,
    Number(quantityKg)
  );
  return parseGraftPayload<{
    success: boolean;
    produceId: string;
    requestedQuantityKg: number;
    remoteValidation: {
      valid: boolean;
      reason: string;
      availableKg?: number;
      remainingAvailableKg?: number;
      _invocationMetadata?: {
        provider: string;
        channel: string;
        package: string;
        host: string;
        timestamp: string;
      };
    };
    serviceCall: string;
  }>(raw);
}

export async function createOrderAction(payload: {
  produceId: string;
  quantityKg: number;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryState: string;
  unitPrice?: number;
}): Promise<OrderRecord> {
  ensureGraftConfigured();
  const raw = await OrderService.createOrder(JSON.stringify(payload));
  return parseGraftPayload<OrderRecord>(raw);
}

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: string,
  trackingNotes: string
): Promise<OrderRecord> {
  ensureGraftConfigured();
  const raw = await OrderService.updateOrderStatus(
    orderId,
    newStatus,
    trackingNotes
  );
  return parseGraftPayload<OrderRecord>(raw);
}

export async function getOrderStatsAction() {
  ensureGraftConfigured();
  const raw = await OrderService.getOrderStats();
  return parseGraftPayload<{
    totalOrders: number;
    totalGmvInr: number;
    deliveredOrders: number;
    activeOrders: number;
    escrowLockedInr: number;
  }>(raw);
}

// ---------------------------------------------------------------------------
// Price Insights Service Actions (via @graft/npm-price-insights-service -> :8086)
// ---------------------------------------------------------------------------

export async function getMarketPriceComparisonsAction(cropName = "") {
  ensureGraftConfigured();
  const raw = await PriceInsightsService.getMarketPriceComparison(cropName);
  return parseGraftPayload<{
    isSimulated: boolean;
    dataSource: string;
    disclaimer: string;
    comparisons?: MarketPriceSummary[];
    crop?: MarketPriceSummary;
  }>(raw);
}

export async function getAveragePricesAction() {
  ensureGraftConfigured();
  const raw = await PriceInsightsService.calculateAveragePrices();
  return parseGraftPayload<{
    isSimulatedMandi: boolean;
    disclaimer: string;
    calculatedAverages: Array<{
      cropName: string;
      category: string;
      simulatedLocalMandiPrice: number;
      platformAveragePrice: number;
      priceRange: { min: number; max: number };
      farmerPremiumPercentage: number;
      isSimulatedMandi: boolean;
      hasLiveListings: boolean;
    }>;
    totalTrackedCrops: number;
  }>(raw);
}

export async function getDemandTrendsAction(): Promise<DemandTrendsReport> {
  ensureGraftConfigured();
  const raw = await PriceInsightsService.analyzeDemandTrends();
  return parseGraftPayload<DemandTrendsReport>(raw);
}

export async function getFarmerPricingRecommendationAction(
  cropName: string,
  grade: string,
  quantityKg: number
): Promise<PricingRecommendation> {
  ensureGraftConfigured();
  const raw = await PriceInsightsService.getFarmerPricingRecommendation(
    cropName,
    grade,
    Number(quantityKg)
  );
  return parseGraftPayload<PricingRecommendation>(raw);
}

// ---------------------------------------------------------------------------
// Live Gateway Diagnostics (All 4 Independent Graftcode Gateways)
// ---------------------------------------------------------------------------

export async function checkGatewayHealthAction(): Promise<GatewayHealthStatus[]> {
  const targets = [
    { service: "Produce Service", port: 8080, httpPort: 8081, wsEndpoint: GRAFT_ENDPOINTS.produce, visionUrl: "http://localhost:8080" },
    { service: "Buyer Service", port: 8082, httpPort: 8083, wsEndpoint: GRAFT_ENDPOINTS.buyer, visionUrl: "http://localhost:8082" },
    { service: "Order Service", port: 8084, httpPort: 8085, wsEndpoint: GRAFT_ENDPOINTS.order, visionUrl: "http://localhost:8084" },
    { service: "Price Insights Service", port: 8086, httpPort: 8087, wsEndpoint: GRAFT_ENDPOINTS.insights, visionUrl: "http://localhost:8086" },
  ];

  const checks = await Promise.all(
    targets.map(async (t) => {
      const start = Date.now();
      try {
        const res = await fetch(`http://localhost:${t.port}/status`, {
          cache: "no-store",
          signal: AbortSignal.timeout(2000),
        });
        return {
          ...t,
          healthy: res.ok,
          latencyMs: Date.now() - start,
        };
      } catch {
        return {
          ...t,
          healthy: false,
          latencyMs: Date.now() - start,
        };
      }
    })
  );

  return checks;
}
