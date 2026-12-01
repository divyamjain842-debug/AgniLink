"use client";

import React, { useState } from "react";
import {
  Cpu,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ExternalLink,
  ArrowRight,
  Database,
  Server,
} from "lucide-react";
import type { GatewayHealthStatus } from "@/types/marketplace";
import { checkGatewayHealthAction } from "@/app/actions/marketplace";

interface MeshInspectorTabProps {
  initialHealth: GatewayHealthStatus[];
}

export function MeshInspectorTab({ initialHealth }: MeshInspectorTabProps) {
  const [health, setHealth] = useState<GatewayHealthStatus[]>(initialHealth);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshHealth = async () => {
    setRefreshing(true);
    try {
      const updated = await checkGatewayHealthAction();
      setHealth(updated);
    } finally {
      setRefreshing(false);
    }
  };

  const serviceSpecs = [
    {
      name: "Produce Service",
      pkg: "@graft/npm-produce-service@1.0.2",
      port: 8080,
      db: "data/produce.json & data/farmers.json",
      methods: "registerFarmer, listFarmers, createProduce, updateProduce, listProduce, validateAndReserveProduce, releaseOrFulfillProduce",
    },
    {
      name: "Buyer Service",
      pkg: "@graft/npm-buyer-service@1.0.2",
      port: 8082,
      db: "data/buyers.json & data/demands.json",
      methods: "registerBuyer, searchBuyers, createDemand, listDemands, findMatchingDemandsForProduce, getBuyerStats",
    },
    {
      name: "Order Service",
      pkg: "@graft/npm-order-service@1.0.2",
      port: 8084,
      db: "data/orders.json (+ Remote ProduceService WS)",
      methods: "validateProduceAvailabilityRemotely, createOrder, listOrders, updateOrderStatus, getOrderStats",
    },
    {
      name: "Price Insights Service",
      pkg: "@graft/npm-price-insights-service@1.0.2",
      port: 8086,
      db: "data/insights.json (+ Remote Produce & Buyer WS)",
      methods: "getMarketPriceComparison, calculateAveragePrices, analyzeDemandTrends, getFarmerPricingRecommendation",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Zero-REST Hypertube Service Mesh • Project ID: 01a22db2...
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Graftcode Distributed Architecture & Live Gateways
          </h2>
        </div>
        <button
          onClick={handleRefreshHealth}
          disabled={refreshing}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center gap-2 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          Ping All 4 Gateways
        </button>
      </div>

      {/* Live Gateway Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {health.map((g) => (
          <div
            key={g.service}
            className={`rounded-2xl border p-5 shadow-sm space-y-3 ${
              g.healthy
                ? "bg-white border-emerald-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-900">{g.service}</span>
              {g.healthy ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> LIVE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
                  <XCircle className="w-3.5 h-3.5" /> DOWN
                </span>
              )}
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-1">
              <p>WS: {g.wsEndpoint}</p>
              <p>Latency: {g.latencyMs} ms</p>
            </div>
            <a
              href={g.visionUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900"
            >
              Open Graftcode Vision ({g.visionUrl})
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

      {/* Architecture Flow Diagram */}
      <div className="bg-slate-950 text-white rounded-2xl p-6 space-y-5 shadow-lg">
        <h3 className="text-lg font-extrabold flex items-center gap-2">
          <Cpu className="w-5 h-5 text-emerald-400" />
          Verified Distributed Call Graph (Zero-REST / Hypertube Binary RPC)
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center text-xs">
          <div className="rounded-xl bg-slate-900 border border-slate-700 p-4 space-y-2">
            <span className="text-emerald-400 font-bold uppercase">1. Next.js 15 Frontend</span>
            <p className="font-bold text-sm">Server Actions & App Router</p>
            <p className="text-slate-400">
              Imports all 4 official <code className="text-amber-300">@graft/npm-*</code> packages via{" "}
              <code className="text-emerald-300">src/graft/config.ts</code>.
            </p>
          </div>

          <div className="rounded-xl bg-slate-900 border border-indigo-700/60 p-4 space-y-2">
            <span className="text-indigo-300 font-bold uppercase">2. Graftcode Gateways (WebSocket)</span>
            <div className="space-y-1 font-mono text-[11px] text-slate-200">
              <p>ProduceService → ws://localhost:8080/ws</p>
              <p>BuyerService   → ws://localhost:8082/ws</p>
              <p>OrderService   → ws://localhost:8084/ws</p>
              <p>PriceInsights  → ws://localhost:8086/ws</p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-900 border border-amber-700/60 p-4 space-y-2">
            <span className="text-amber-300 font-bold uppercase">3. Backend-to-Backend Graft Calls</span>
            <div className="space-y-1.5 text-slate-200">
              <p className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                OrderService <ArrowRight className="w-3 h-3" /> ProduceService (8080)
              </p>
              <p className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                PriceInsights <ArrowRight className="w-3 h-3" /> Produce & Buyer (8080, 8082)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Package & Persistence Specification Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-extrabold text-slate-900">
            Microservice Contract & Persistence Registry
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {serviceSpecs.map((s) => (
            <div key={s.name} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-base">{s.name}</span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200">
                    {s.pkg}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-mono">{s.methods}</p>
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-1.5 shrink-0">
                <Database className="w-4 h-4 text-emerald-700" />
                <span>{s.db}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
