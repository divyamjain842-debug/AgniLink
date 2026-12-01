"use client";

import React from "react";
import {
  AlertTriangle,
  TrendingUp,
  BarChart3,
  Scale,
  ArrowUpRight,
  Cpu,
} from "lucide-react";
import type {
  MarketPriceSummary,
  DemandTrendsReport,
} from "@/types/marketplace";

interface PriceInsightsTabProps {
  summaries: MarketPriceSummary[];
  trends: DemandTrendsReport;
  averages: Array<{
    cropName: string;
    category: string;
    simulatedLocalMandiPrice: number;
    platformAveragePrice: number;
    priceRange: { min: number; max: number };
    farmerPremiumPercentage: number;
    isSimulatedMandi: boolean;
    hasLiveListings: boolean;
  }>;
}

export function PriceInsightsTab({
  summaries,
  trends,
  averages,
}: PriceInsightsTabProps) {
  return (
    <div className="space-y-6">
      {/* Mandatory Simulated Data Disclosure Banner */}
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex items-start gap-3.5 shadow-sm">
        <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-amber-950 uppercase tracking-wide">
              Simulated Market Benchmark Disclosure
            </h3>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-950">
              SIMULATED_AGMARKNET_DATA
            </span>
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            External APMC Mandi and Wholesale Terminal price benchmarks displayed below are{" "}
            <strong>simulated demo datasets</strong> for comparison (no external government API is configured).
            Platform average prices, supply volumes, and buyer demand totals are{" "}
            <strong>live distributed calculations</strong> fetched remotely by{" "}
            <code className="font-mono bg-white/70 px-1 rounded">PriceInsightsService</code> (8086) from{" "}
            <code className="font-mono bg-white/70 px-1 rounded">ProduceService</code> (8080) and{" "}
            <code className="font-mono bg-white/70 px-1 rounded">BuyerService</code> (8082) via Graftcode.
          </p>
        </div>
      </div>

      {/* Macro Cross-Service Analytics KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase">Live Available Supply</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {trends.macroMetrics.totalSupplyKg.toLocaleString("en-IN")} kg
          </p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
            From ProduceService via Graftcode
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase">Active Institutional Demand</p>
          <p className="text-2xl font-extrabold text-indigo-800 mt-1">
            {trends.macroMetrics.totalDemandKg.toLocaleString("en-IN")} kg
          </p>
          <p className="text-[11px] text-indigo-700 font-semibold mt-1">
            From BuyerService via Graftcode
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase">Demand / Supply Ratio</p>
          <p className="text-2xl font-extrabold text-emerald-800 mt-1">
            {trends.macroMetrics.demandToSupplyRatio}x
          </p>
          <p className="text-[11px] font-bold text-amber-700 mt-1">
            {trends.macroMetrics.marketPressure.replace(/_/g, " ")}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase">Distributed Sources</p>
          <div className="mt-1.5 space-y-1">
            {trends.integratedServices.map((s) => (
              <div
                key={s.service}
                className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1.5"
              >
                <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                {s.service} ({s.host})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Price Comparison Visual Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-700" />
              Simulated APMC Mandi vs AgriLink Direct Farmgate Comparison
            </h3>
            <p className="text-xs text-slate-500">
              Platform averages computed dynamically from live ProduceService listings
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900">
            APMC Benchmarks: Simulated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {averages.map((row) => {
            const summary = summaries.find((s) => s.cropName === row.cropName);
            const terminalPrice = summary?.wholesaleTerminalPrice || Math.round(row.platformAveragePrice * 1.12);
            const maxVal = Math.max(terminalPrice, row.platformAveragePrice, row.simulatedLocalMandiPrice) || 100;

            return (
              <div
                key={row.cropName}
                className="rounded-xl border border-slate-200 p-4 bg-[#FAF8F4] space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-extrabold text-slate-900">{row.cropName}</h4>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {row.category} {row.hasLiveListings ? "• Live Platform Rate" : "• Seeded Demo"}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold inline-flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    +{row.farmerPremiumPercentage}% Farmer Gain
                  </span>
                </div>

                {/* Comparison Bars */}
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-slate-600 mb-0.5">
                      <span>Simulated Local APMC Mandi</span>
                      <span className="font-bold">₹{row.simulatedLocalMandiPrice}/kg</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-slate-500 rounded-full"
                        style={{ width: `${(row.simulatedLocalMandiPrice / maxVal) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-emerald-800 mb-0.5">
                      <span>AgriLink Direct Farmgate</span>
                      <span>₹{row.platformAveragePrice}/kg</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-emerald-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${(row.platformAveragePrice / maxVal) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-indigo-800 mb-0.5">
                      <span>Simulated Wholesale Terminal</span>
                      <span className="font-bold">₹{terminalPrice}/kg</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-indigo-100 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${(terminalPrice / maxVal) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Supply vs Demand Crop Balance Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Scale className="w-5 h-5 text-indigo-700" />
            Live Supply vs. Demand Balance Analysis
          </h3>
          <span className="text-xs font-mono text-slate-500">
            Updated: {new Date(trends.timestamp).toLocaleTimeString("en-IN")}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Commodity</th>
                <th className="px-5 py-3">Platform Supply (kg)</th>
                <th className="px-5 py-3">Buyer Demand (kg)</th>
                <th className="px-5 py-3">Market Balance</th>
                <th className="px-5 py-3">Farmer Advisory</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trends.cropBalance.map((c) => (
                <tr key={c.crop} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-extrabold text-slate-900">{c.crop}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-700">
                    {c.supplyKg.toLocaleString("en-IN")} kg
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-indigo-800">
                    {c.demandKg.toLocaleString("en-IN")} kg
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                        c.marketStatus === "HIGH_DEMAND_SHORTAGE"
                          ? "bg-amber-100 text-amber-900"
                          : c.marketStatus === "SURPLUS_SUPPLY"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {c.marketStatus.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    {c.recommendedActionForFarmers.replace(/_/g, " ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
