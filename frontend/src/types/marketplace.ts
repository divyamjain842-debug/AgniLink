export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  village: string;
  district: string;
  state: string;
  mandi: string;
  farmSizeAcres: number;
  primaryCrops: string[];
  organicCertified: boolean;
  verified: boolean;
  rating: number;
  createdAt: string;
}

export interface ProduceListing {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  cropName: string;
  category: string;
  variety: string;
  quantityKg: number;
  availableKg: number;
  reservedKg: number;
  pricePerKg: number;
  minOrderKg: number;
  harvestDate: string;
  harvestStatus: "READY_TO_SHIP" | "HARVESTING_SOON" | "STANDING_CROP" | string;
  locationState: string;
  locationMandi: string;
  organicCertified: boolean;
  qualityGrade: string;
  availabilityStatus: "AVAILABLE" | "RESERVED" | "SOLD_OUT" | "HARVESTED" | string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerProfile {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  businessType: string;
  categoryInterest: string[];
  gstNumber: string;
  address: string;
  city: string;
  state: string;
  deliveryPincode: string;
  verified: boolean;
  rating: number;
  ordersCount: number;
  createdAt: string;
}

export interface DemandRecord {
  id: string;
  buyerId: string;
  buyerName: string;
  cropName: string;
  requiredQuantityKg: number;
  targetPricePerKg: number;
  maxPricePerKg: number;
  deliveryDeadline: string;
  preferredGrade: string;
  deliveryState: string;
  status: "OPEN" | "MATCHED" | "FULFILLED" | "EXPIRED" | string;
  matchedVolumeKg: number;
  notes: string;
  createdAt: string;
}

export interface DemandMatch {
  demand: DemandRecord;
  matchScore: number;
  potentialRevenueInr: number;
  priceCompetitiveness: "HIGH_PROFIT" | "NEGOTIABLE" | string;
}

export interface OrderTrackingUpdate {
  stage: string;
  timestamp: string;
  notes: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  produceId: string;
  cropName: string;
  quantityKg: number;
  unitPrice: number;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED" | string;
  paymentStatus: "ESCROW_LOCKED" | "PAYMENT_RELEASED" | "REFUNDED" | string;
  deliveryAddress: string;
  deliveryState: string;
  trackingStage: string;
  trackingUpdates: OrderTrackingUpdate[];
  remoteInvocationDetails?: {
    provider: string;
    channel: string;
    package?: string;
    host?: string;
    timestamp: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarketPriceSummary {
  cropName: string;
  category: string;
  isSimulated: boolean;
  dataSource: string;
  disclaimer: string;
  localMandiAvgPrice: number;
  agriLinkDirectAvgPrice: number;
  wholesaleTerminalPrice: number;
  farmerAdvantagePercent: string;
  priceTrendWeeklyPercent: string;
  volatilityIndex: string;
  demandIndex: string;
  historicalTrend30Days: number[];
}

export interface DemandTrendsReport {
  isSimulatedBenchmarks: boolean;
  dataSource: string;
  integratedServices: Array<{ service: string; channel: string; host: string }>;
  macroMetrics: {
    totalSupplyKg: number;
    totalDemandKg: number;
    demandToSupplyRatio: number;
    marketPressure: string;
  };
  cropBalance: Array<{
    crop: string;
    supplyKg: number;
    demandKg: number;
    deficitKg: number;
    marketStatus: string;
    recommendedActionForFarmers: string;
  }>;
  timestamp: string;
}

export interface PricingRecommendation {
  isSimulated: boolean;
  cropName: string;
  grade: string;
  quantityKg: number;
  pricingGuidance: {
    recommendedPricePerKg: number;
    minProfitablePricePerKg: number;
    topTierExportPricePerKg: number;
    simulatedMandiFloorPrice: number;
    estimatedExtraProfitPerKg: number;
    estimatedTotalExtraProfitInr: number;
  };
  aiInsight: string;
  disclaimer: string;
}

export interface GatewayHealthStatus {
  service: string;
  port: number;
  httpPort: number;
  wsEndpoint: string;
  visionUrl: string;
  healthy: boolean;
  latencyMs: number;
}
