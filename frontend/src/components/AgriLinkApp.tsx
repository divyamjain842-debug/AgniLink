"use client";

import React, { useState, useCallback } from "react";
import {
  Sprout,
  Store,
  Tractor,
  Building2,
  Megaphone,
  Truck,
  TrendingUp,
  Cpu,
  Globe,
  RefreshCw,
} from "lucide-react";
import type {
  FarmerProfile,
  ProduceListing,
  BuyerProfile,
  DemandRecord,
  OrderRecord,
  MarketPriceSummary,
  DemandTrendsReport,
  GatewayHealthStatus,
} from "@/types/marketplace";
import {
  TRANSLATIONS,
  LOCALE_LABELS,
  type LocaleCode,
} from "@/lib/i18n";
import {
  getProduceListingsAction,
  getFarmersAction,
  searchBuyersAction,
  getDemandsAction,
  getOrdersAction,
  getMarketPriceComparisonsAction,
  getAveragePricesAction,
  getDemandTrendsAction,
  checkGatewayHealthAction,
} from "@/app/actions/marketplace";
import { MarketplaceTab } from "./MarketplaceTab";
import { FarmerDashboardTab } from "./FarmerDashboardTab";
import { BuyerDemandTab } from "./BuyerDemandTab";
import { OrdersTrackingTab } from "./OrdersTrackingTab";
import { PriceInsightsTab } from "./PriceInsightsTab";
import { MeshInspectorTab } from "./MeshInspectorTab";
import { OrderModal } from "./OrderModal";

interface AgriLinkAppProps {
  initialProduce: ProduceListing[];
  initialFarmers: FarmerProfile[];
  initialBuyers: BuyerProfile[];
  initialDemands: DemandRecord[];
  initialOrders: OrderRecord[];
  initialSummaries: MarketPriceSummary[];
  initialAverages: Array<{
    cropName: string;
    category: string;
    simulatedLocalMandiPrice: number;
    platformAveragePrice: number;
    priceRange: { min: number; max: number };
    farmerPremiumPercentage: number;
    isSimulatedMandi: boolean;
    hasLiveListings: boolean;
  }>;
  initialTrends: DemandTrendsReport;
  initialHealth: GatewayHealthStatus[];
}

export function AgriLinkApp({
  initialProduce,
  initialFarmers,
  initialBuyers,
  initialDemands,
  initialOrders,
  initialSummaries,
  initialAverages,
  initialTrends,
  initialHealth,
}: AgriLinkAppProps) {
  const [activeTab, setActiveTab] = useState<string>("marketplace");
  const [locale, setLocale] = useState<LocaleCode>("en");

  const [produce, setProduce] = useState<ProduceListing[]>(initialProduce);
  const [farmers, setFarmers] = useState<FarmerProfile[]>(initialFarmers);
  const [buyers, setBuyers] = useState<BuyerProfile[]>(initialBuyers);
  const [demands, setDemands] = useState<DemandRecord[]>(initialDemands);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [summaries, setSummaries] = useState<MarketPriceSummary[]>(initialSummaries);
  const [averages, setAverages] = useState(initialAverages);
  const [trends, setTrends] = useState<DemandTrendsReport>(initialTrends);
  const [health, setHealth] = useState<GatewayHealthStatus[]>(initialHealth);

  const [orderModalProduce, setOrderModalProduce] = useState<ProduceListing | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const t = TRANSLATIONS[locale];

  const refreshAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [
        nextProduce,
        nextFarmers,
        nextBuyers,
        nextDemands,
        nextOrders,
        nextComp,
        nextAvg,
        nextTrends,
        nextHealth,
      ] = await Promise.all([
        getProduceListingsAction(),
        getFarmersAction(),
        searchBuyersAction("", "All", "All"),
        getDemandsAction(),
        getOrdersAction(),
        getMarketPriceComparisonsAction(""),
        getAveragePricesAction(),
        getDemandTrendsAction(),
        checkGatewayHealthAction(),
      ]);

      setProduce(nextProduce);
      setFarmers(nextFarmers);
      setBuyers(nextBuyers);
      setDemands(nextDemands);
      setOrders(nextOrders);
      if (nextComp.comparisons) setSummaries(nextComp.comparisons);
      setAverages(nextAvg.calculatedAverages);
      setTrends(nextTrends);
      setHealth(nextHealth);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const liveGatewayCount = health.filter((h) => h.healthy).length;

  const navItems = [
    { id: "marketplace", label: t.navMarketplace, icon: Store },
    { id: "farmer", label: t.navFarmerHub, icon: Tractor },
    { id: "buyer", label: t.navBuyerHub, icon: Building2 },
    { id: "demands", label: t.navDemandBoard, icon: Megaphone },
    { id: "orders", label: t.navOrders, icon: Truck },
    { id: "insights", label: t.navInsights, icon: TrendingUp },
    { id: "architecture", label: t.navArchitecture, icon: Cpu },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div
            onClick={() => setActiveTab("marketplace")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shadow-sm">
              <Sprout className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  {t.brandName}
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  PS21 • Graftcode
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{t.tagline}</p>
            </div>
          </div>

          {/* Right Controls: Gateway Status, Refresh, Language */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setActiveTab("architecture")}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors ${
                liveGatewayCount === 4
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-amber-50 text-amber-900 border-amber-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  liveGatewayCount === 4 ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              {liveGatewayCount}/4 Gateways Live
            </button>

            <button
              onClick={refreshAllData}
              disabled={refreshing}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              title="Sync live state across all 4 Graftcode services"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Sync
            </button>

            <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl px-2.5 py-1 border border-slate-200">
              <Globe className="w-3.5 h-3.5 text-slate-600" />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as LocaleCode)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none py-1"
              >
                {Object.entries(LOCALE_LABELS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Navigation Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 border-t border-slate-100 overflow-x-auto">
          <nav className="flex items-center gap-1.5 py-2" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap inline-flex items-center gap-2 transition-all ${
                    isActive
                      ? "bg-emerald-800 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Live Quick Telemetry Bar */}
      <div className="bg-emerald-950 text-emerald-100 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              <strong>{produce.length}</strong> Active Harvests
            </span>
            <span>
              <strong>{farmers.length}</strong> Registered Farmers
            </span>
            <span>
              <strong>{buyers.length}</strong> Verified Buyers
            </span>
            <span>
              <strong>{demands.length}</strong> Open Demands
            </span>
            <span>
              <strong>{orders.length}</strong> Escrow Orders
            </span>
          </div>
          <span className="font-mono text-[11px] text-amber-300">
            Ratio: {trends.macroMetrics.demandToSupplyRatio}x Demand/Supply •{" "}
            {trends.macroMetrics.marketPressure.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === "marketplace" && (
          <MarketplaceTab
            produce={produce}
            buyers={buyers}
            priceSummaries={summaries}
            t={t}
            onSelectOrder={(item) => setOrderModalProduce(item)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === "farmer" && (
          <FarmerDashboardTab
            farmers={farmers}
            produce={produce}
            onRefresh={refreshAllData}
          />
        )}

        {(activeTab === "buyer" || activeTab === "demands") && (
          <BuyerDemandTab
            buyers={buyers}
            demands={demands}
            mode={activeTab === "demands" ? "demands" : "buyer"}
            onRefresh={refreshAllData}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === "orders" && (
          <OrdersTrackingTab
            orders={orders}
            produce={produce}
            onRefresh={refreshAllData}
          />
        )}

        {activeTab === "insights" && (
          <PriceInsightsTab
            summaries={summaries}
            trends={trends}
            averages={averages}
          />
        )}

        {activeTab === "architecture" && (
          <MeshInspectorTab initialHealth={health} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            <strong>AgriLink</strong> — Track PS21 Microservices & Distributed Systems • Powered by{" "}
            <span className="font-bold text-emerald-800">Graftcode Gateway (Hypertube RPC)</span>
          </p>
          <p className="font-mono">
            4 Services: Produce (:8080) • Buyer (:8082) • Order (:8084) • PriceInsights (:8086)
          </p>
        </div>
      </footer>

      {/* Order Placement Modal */}
      {orderModalProduce && (
        <OrderModal
          produce={orderModalProduce}
          buyers={buyers}
          onClose={() => setOrderModalProduce(null)}
          onOrderCreated={refreshAllData}
        />
      )}
    </div>
  );
}
