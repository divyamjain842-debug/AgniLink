import {
  GraftConfig as ProduceGraftConfig,
  ProduceService,
} from "@graft/npm-produce-service";
import {
  GraftConfig as BuyerGraftConfig,
  BuyerService,
} from "@graft/npm-buyer-service";
import {
  GraftConfig as OrderGraftConfig,
  OrderService,
} from "@graft/npm-order-service";
import {
  GraftConfig as InsightsGraftConfig,
  PriceInsightsService,
} from "@graft/npm-price-insights-service";

export const GRAFT_ENDPOINTS = {
  produce: process.env.GRAFT_PRODUCE_WS || process.env.GRAFT_GATEWAY_WS || "ws://localhost:8080/ws",
  buyer: process.env.GRAFT_BUYER_WS || "ws://localhost:8082/ws",
  order: process.env.GRAFT_ORDER_WS || "ws://localhost:8084/ws",
  insights: process.env.GRAFT_INSIGHTS_WS || "ws://localhost:8086/ws",
};

const globalForGraft = globalThis as unknown as { __agriGraftInitialized?: boolean };

export function ensureGraftConfigured() {
  if (globalForGraft.__agriGraftInitialized) return;

  ProduceGraftConfig.host = GRAFT_ENDPOINTS.produce;
  ProduceGraftConfig.stateless = true;

  BuyerGraftConfig.host = GRAFT_ENDPOINTS.buyer;
  BuyerGraftConfig.stateless = true;

  // OrderService and PriceInsightsService expose async B2B orchestration methods,
  // so stateless=false allows Hypertube to await server-side Promises cleanly.
  OrderGraftConfig.host = GRAFT_ENDPOINTS.order;
  OrderGraftConfig.stateless = false;

  InsightsGraftConfig.host = GRAFT_ENDPOINTS.insights;
  InsightsGraftConfig.stateless = false;

  globalForGraft.__agriGraftInitialized = true;
}

export function parseGraftPayload<T>(raw: unknown): T {
  if (typeof raw === "string") {
    return JSON.parse(raw) as T;
  }
  return raw as T;
}

ensureGraftConfigured();

export {
  ProduceService,
  BuyerService,
  OrderService,
  PriceInsightsService,
  ProduceGraftConfig,
  BuyerGraftConfig,
  OrderGraftConfig,
  InsightsGraftConfig,
};
