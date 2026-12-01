"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  MapPin,
  Leaf,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Clock,
  Sprout,
  Filter,
  Users,
} from "lucide-react";
import type {
  ProduceListing,
  BuyerProfile,
  MarketPriceSummary,
  DemandMatch,
} from "@/types/marketplace";
import type { TranslationBundle } from "@/lib/i18n";
import { findMatchingDemandsAction } from "@/app/actions/marketplace";

interface MarketplaceTabProps {
  produce: ProduceListing[];
  buyers: BuyerProfile[];
  priceSummaries: MarketPriceSummary[];
  t: TranslationBundle;
  onSelectOrder: (item: ProduceListing) => void;
  onNavigateTab: (tab: string) => void;
}

export function MarketplaceTab({
  produce,
  buyers,
  priceSummaries,
  t,
  onSelectOrder,
  onNavigateTab,
}: MarketplaceTabProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [organicOnly, setOrganicOnly] = useState(false);

  const [matchModalCrop, setMatchModalCrop] = useState<ProduceListing | null>(null);
  const [matches, setMatches] = useState<DemandMatch[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(produce.map((p) => p.category)))],
    [produce]
  );

  const states = useMemo(
    () => ["All", ...Array.from(new Set(produce.map((p) => p.locationState)))],
    [produce]
  );

  const filteredProduce = useMemo(() => {
    return produce.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.cropName.toLowerCase().includes(q) ||
        p.variety.toLowerCase().includes(q) ||
        p.farmerName.toLowerCase().includes(q) ||
        p.locationMandi.toLowerCase().includes(q);
      const matchesCat = categoryFilter === "All" || p.category === categoryFilter;
      const matchesState = stateFilter === "All" || p.locationState === stateFilter;
      const matchesOrganic = !organicOnly || p.organicCertified;
      return matchesSearch && matchesCat && matchesState && matchesOrganic;
    });
  }, [produce, search, categoryFilter, stateFilter, organicOnly]);

  const getBenchmarkForCrop = (cropName: string) =>
    priceSummaries.find(
      (s) =>
        s.cropName.toLowerCase() === cropName.toLowerCase() ||
        cropName.toLowerCase().includes(s.cropName.toLowerCase())
    );

  const handleFindMatches = async (item: ProduceListing) => {
    setMatchModalCrop(item);
    setLoadingMatches(true);
    try {
      const res = await findMatchingDemandsAction(
        item.cropName,
        item.availableKg,
        item.pricePerKg,
        item.qualityGrade
      );
      setMatches(res);
    } finally {
      setLoadingMatches(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white p-6 sm:p-8 shadow-lg relative overflow-hidden">
        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-emerald-100 text-xs font-bold tracking-wide">
            <Sprout className="w-4 h-4 text-amber-300" />
            {t.graftConnected}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {t.heroTitle}
          </h1>
          <p className="text-emerald-100/90 text-sm sm:text-base max-w-2xl leading-relaxed">
            {t.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigateTab("farmer")}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-md transition-all"
            >
              <Sprout className="w-4 h-4" />
              {t.ctaListHarvest}
            </button>
            <button
              onClick={() => onNavigateTab("demands")}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm border border-white/25 flex items-center gap-2 transition-all"
            >
              <Users className="w-4 h-4" />
              {t.ctaPostDemand}
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, variety, farmer name, or APMC mandi..."
            className="w-full min-h-[44px] rounded-xl border border-slate-300 pl-11 pr-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div className="flex flex-wrap gap-2.5 items-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase px-1">
            <Filter className="w-3.5 h-3.5" />
            Filters:
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Categories" : c}
              </option>
            ))}
          </select>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All States" : s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOrganicOnly(!organicOnly)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border transition-colors ${
              organicOnly
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
            }`}
          >
            <Leaf className="w-4 h-4" />
            Organic Only
          </button>
        </div>
      </div>

      {/* Produce Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredProduce.map((item) => {
          const benchmark = getBenchmarkForCrop(item.cropName);
          const isAvailable = item.availableKg > 0 && item.availabilityStatus !== "SOLD_OUT";
          const harvestBadge =
            item.harvestStatus === "READY_TO_SHIP"
              ? { label: "Ready to Ship", cls: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 }
              : { label: item.harvestStatus.replace(/_/g, " "), cls: "bg-amber-100 text-amber-800", icon: Clock };
          const HarvestIcon = harvestBadge.icon;

          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {item.category}
                      </span>
                      {item.organicCertified && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
                          <Leaf className="w-3 h-3" /> Organic
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${harvestBadge.cls}`}
                      >
                        <HarvestIcon className="w-3 h-3" /> {harvestBadge.label}
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {item.cropName}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {item.variety} • {item.qualityGrade}
                    </p>
                  </div>
                </div>

                {/* Big Price & Stock Block */}
                <div className="grid grid-cols-2 gap-3 bg-[#FAF8F4] rounded-xl p-3.5 border border-amber-200/60">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">Direct Farm Price</p>
                    <p className="text-2xl font-extrabold text-emerald-800">
                      ₹{item.pricePerKg.toFixed(1)}
                      <span className="text-xs font-semibold text-slate-500">
                        {" "}
                        {t.perKg}
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">
                      {t.availableStock}
                    </p>
                    <p className="text-xl font-extrabold text-slate-900">
                      {item.availableKg.toLocaleString("en-IN")} kg
                    </p>
                    {item.reservedKg > 0 && (
                      <p className="text-[11px] font-semibold text-amber-700">
                        {item.reservedKg.toLocaleString("en-IN")} kg reserved
                      </p>
                    )}
                  </div>
                </div>

                {/* Simulated APMC Comparison Inline */}
                {benchmark && (
                  <div className="flex items-center justify-between text-xs bg-indigo-50/70 border border-indigo-100 rounded-xl px-3 py-2">
                    <span className="text-indigo-900 font-medium flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                      Simulated APMC: ₹{benchmark.localMandiAvgPrice}/kg
                    </span>
                    <span className="font-bold text-emerald-700">
                      {benchmark.farmerAdvantagePercent} farmer gain
                    </span>
                  </div>
                )}

                <p className="text-sm text-slate-600 line-clamp-2">{item.description}</p>

                {/* Farmer & Location */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div>
                    <span className="font-bold text-slate-800">{item.farmerName}</span>
                    <span className="block text-slate-500">
                      Min order: {item.minOrderKg} kg
                    </span>
                  </div>
                  <div className="text-right flex items-center gap-1 text-slate-600 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      {item.locationMandi}, {item.locationState}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 pt-0 flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={() => onSelectOrder(item)}
                  disabled={!isAvailable || buyers.length === 0}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {isAvailable ? t.placeOrder : "Sold Out"}
                </button>
                <button
                  onClick={() => handleFindMatches(item)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  {t.preHarvestMatch}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProduce.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-lg font-bold text-slate-700">No produce listings match your filters.</p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search query or switching to All Categories.
          </p>
        </div>
      )}

      {/* Pre-Harvest Buyer Matches Modal */}
      {matchModalCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold uppercase text-amber-700 tracking-wide">
                  BuyerService Pre-Harvest Matching Engine
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Buyers Actively Seeking {matchModalCrop.cropName}
                </h3>
              </div>
              <button
                onClick={() => setMatchModalCrop(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700"
              >
                Close
              </button>
            </div>

            {loadingMatches ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Querying BuyerService via Graftcode...
              </p>
            ) : matches.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-base font-bold text-slate-700">
                  No open buyer demands currently match {matchModalCrop.cropName}.
                </p>
                <p className="text-sm text-slate-500">
                  Post a buyer requirement in the Demand-First Board to test instant matching!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {matches.map((m) => (
                  <div
                    key={m.demand.id}
                    className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-xs font-extrabold">
                          {m.matchScore}% Match
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                          {m.priceCompetitiveness}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900">{m.demand.buyerName}</h4>
                      <p className="text-xs text-slate-600">
                        Needs <strong>{m.demand.requiredQuantityKg.toLocaleString("en-IN")} kg</strong>{" "}
                        • Target ₹{m.demand.targetPricePerKg}/kg (Max ₹{m.demand.maxPricePerKg}/kg) •
                        Deliver to {m.demand.deliveryState} by {m.demand.deliveryDeadline}
                      </p>
                      <p className="text-xs text-slate-500 italic">{m.demand.notes}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-xs text-slate-500 font-semibold">Est. Contract Value</p>
                      <p className="text-lg font-extrabold text-emerald-800">
                        ₹{m.potentialRevenueInr.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
