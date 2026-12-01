"use client";

import React, { useState, useMemo } from "react";
import {
  Building2,
  Search,
  Plus,
  CheckCircle2,
  BadgeCheck,
  Calendar,
  MapPin,
  Loader2,
  Megaphone,
} from "lucide-react";
import type { BuyerProfile, DemandRecord } from "@/types/marketplace";
import {
  registerBuyerAction,
  createDemandAction,
  searchBuyersAction,
} from "@/app/actions/marketplace";

interface BuyerDemandTabProps {
  buyers: BuyerProfile[];
  demands: DemandRecord[];
  mode: "buyer" | "demands";
  onRefresh: () => Promise<void>;
  onNavigateTab: (tab: string) => void;
}

export function BuyerDemandTab({
  buyers,
  demands,
  mode,
  onRefresh,
  onNavigateTab,
}: BuyerDemandTabProps) {
  // Search buyers
  const [buyerQuery, setBuyerQuery] = useState("");
  const [filteredBuyers, setFilteredBuyers] = useState<BuyerProfile[]>(buyers);
  const [searchingBuyers, setSearchingBuyers] = useState(false);

  // Register buyer form
  const [showBuyerForm, setShowBuyerForm] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState("Food Processor & Manufacturer");
  const [gstNumber, setGstNumber] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Maharashtra");
  const [pincode, setPincode] = useState("400001");
  const [savingBuyer, setSavingBuyer] = useState(false);

  // Post demand form
  const [demandBuyerId, setDemandBuyerId] = useState(buyers[0]?.id || "byr-201");
  const [cropName, setCropName] = useState("Nashik Red Onion");
  const [requiredQty, setRequiredQty] = useState(15000);
  const [targetPrice, setTargetPrice] = useState(35);
  const [maxPrice, setMaxPrice] = useState(38);
  const [deadline, setDeadline] = useState("2026-12-22");
  const [preferredGrade, setPreferredGrade] = useState("Grade A (Export / Premium)");
  const [deliveryState, setDeliveryState] = useState("Maharashtra");
  const [notes, setNotes] = useState(
    "Requires machine-graded produce, ventilated 50kg mesh sacks, fast gate-pass clearance."
  );
  const [savingDemand, setSavingDemand] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Sync buyers list if parent refreshes and no active search
  const visibleBuyers = useMemo(
    () => (buyerQuery.trim() ? filteredBuyers : buyers),
    [buyerQuery, filteredBuyers, buyers]
  );

  const handleSearchBuyers = async (q: string) => {
    setBuyerQuery(q);
    setSearchingBuyers(true);
    try {
      const res = await searchBuyersAction(q, "All", "All");
      setFilteredBuyers(res);
    } finally {
      setSearchingBuyers(false);
    }
  };

  const handleRegisterBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBuyer(true);
    setStatusMsg(null);
    try {
      const created = await registerBuyerAction({
        companyName,
        contactPerson,
        email,
        phone,
        businessType,
        gstNumber,
        city,
        state: stateName,
        deliveryPincode: pincode,
      });
      await onRefresh();
      setDemandBuyerId(created.id);
      setShowBuyerForm(false);
      setCompanyName("");
      setPhone("");
      setStatusMsg(`Buyer '${created.companyName}' registered via Graftcode BuyerService!`);
    } finally {
      setSavingBuyer(false);
    }
  };

  const handleCreateDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDemand(true);
    setStatusMsg(null);
    try {
      const b = buyers.find((x) => x.id === demandBuyerId) || buyers[0];
      const created = await createDemandAction({
        buyerId: demandBuyerId,
        buyerName: b?.companyName || "Verified Buyer",
        cropName,
        requiredQuantityKg: Number(requiredQty),
        targetPricePerKg: Number(targetPrice),
        maxPricePerKg: Number(maxPrice),
        deliveryDeadline: deadline,
        preferredGrade,
        deliveryState,
        notes,
      });
      await onRefresh();
      setStatusMsg(
        `Demand for ${created.requiredQuantityKg.toLocaleString("en-IN")} kg ${created.cropName} posted to Demand-First Board!`
      );
    } finally {
      setSavingDemand(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            BuyerService (Port 8082) • Demand-First Procurement
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900">
            {mode === "demands"
              ? "Demand-First Marketplace & Pre-Harvest Contracts"
              : "Buyer Network & Bulk Requirements"}
          </h2>
        </div>
        <button
          onClick={() => setShowBuyerForm(!showBuyerForm)}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm flex items-center gap-2 transition-colors"
        >
          <Building2 className="w-4 h-4" />
          Register New Buyer Company
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-100 border border-emerald-300 px-4 py-3 text-emerald-900 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Register Buyer Form */}
      {showBuyerForm && (
        <form
          onSubmit={handleRegisterBuyer}
          className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-sm space-y-4"
        >
          <h3 className="text-lg font-extrabold text-slate-900">
            Onboard Institutional Buyer / Trader
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Company Name *"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <input
              type="text"
              placeholder="Contact Person *"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              required
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <input
              type="text"
              placeholder="Phone (+91-98xxx-xxxxx) *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <input
              type="email"
              placeholder="Procurement Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm bg-white"
            >
              <option>Food Processor & Manufacturer</option>
              <option>Modern Retail Chain</option>
              <option>Agri Exporter & Wholesaler</option>
              <option>Organic Retailer</option>
            </select>
            <input
              type="text"
              placeholder="GST Number"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <input
              type="text"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <input
              type="text"
              placeholder="State"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
            <input
              type="text"
              placeholder="Delivery Pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowBuyerForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingBuyer}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-indigo-700 text-white font-bold text-sm"
            >
              {savingBuyer ? "Registering..." : "Register Buyer"}
            </button>
          </div>
        </form>
      )}

      {/* Demand-First Board + Post Requirement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Post Buyer Demand Form */}
        <form
          onSubmit={handleCreateDemand}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit"
        >
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-amber-600" />
            Post Bulk Procurement Requirement
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Buyer Company
              </label>
              <select
                value={demandBuyerId}
                onChange={(e) => setDemandBuyerId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-semibold bg-white"
              >
                {buyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Crop Needed
                </label>
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Required Qty (kg)
                </label>
                <input
                  type="number"
                  min={100}
                  value={requiredQty}
                  onChange={(e) => setRequiredQty(Number(e.target.value))}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Target Price (₹/kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(Number(e.target.value))}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-bold text-emerald-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Max Ceiling (₹/kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Delivery State
                </label>
                <input
                  type="text"
                  value={deliveryState}
                  onChange={(e) => setDeliveryState(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Preferred Quality Grade
              </label>
              <select
                value={preferredGrade}
                onChange={(e) => setPreferredGrade(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
              >
                <option>Grade A (Export / Premium)</option>
                <option>Grade B (Standard Market)</option>
                <option>Grade C (Processing Grade)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Quality & Packaging Specifications
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingDemand}
              className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {savingDemand ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
              Publish Buyer Requirement
            </button>
          </div>
        </form>

        {/* Active Demands List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900">
              Active Buyer Demands ({demands.length})
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              Farmers can supply open demands directly
            </span>
          </div>

          <div className="space-y-3.5">
            {demands.map((d) => (
              <div
                key={d.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-amber-300 transition-colors space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                        {d.status}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {d.preferredGrade}
                      </span>
                    </div>
                    <h4 className="text-xl font-extrabold text-slate-900">
                      {d.cropName}
                    </h4>
                    <p className="text-sm font-bold text-indigo-800">
                      {d.buyerName}
                    </p>
                  </div>
                  <div className="text-right bg-amber-50 border border-amber-200 rounded-xl px-4 py-2">
                    <p className="text-[11px] font-bold text-amber-800 uppercase">
                      Target Offer
                    </p>
                    <p className="text-2xl font-extrabold text-slate-900">
                      ₹{d.targetPricePerKg}
                      <span className="text-xs font-semibold text-slate-500">/kg</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Up to ₹{d.maxPricePerKg}/kg
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 rounded-xl p-3">
                  <div>
                    <span className="text-slate-500 block">Required Volume</span>
                    <strong className="text-sm text-slate-900">
                      {d.requiredQuantityKg.toLocaleString("en-IN")} kg
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Delivery Hub</span>
                    <strong className="text-slate-900 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      {d.deliveryState}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Deadline</span>
                    <strong className="text-slate-900 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      {d.deliveryDeadline}
                    </strong>
                  </div>
                </div>

                <p className="text-xs text-slate-600">{d.notes}</p>

                <div className="flex justify-end">
                  <button
                    onClick={() => onNavigateTab("farmer")}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition-colors"
                  >
                    Match Harvest & Supply This Demand →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Verified Buyers Directory */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-slate-900">
            Verified Buyer Directory ({visibleBuyers.length})
          </h3>
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={buyerQuery}
              onChange={(e) => handleSearchBuyers(e.target.value)}
              placeholder="Search buyers via BuyerService..."
              className="w-full min-h-[42px] rounded-xl border border-slate-300 pl-10 pr-4 text-sm"
            />
            {searchingBuyers && (
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600 absolute right-3 top-3" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleBuyers.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3 bg-slate-50/50"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-extrabold text-slate-900">{b.companyName}</h4>
                  {b.verified && (
                    <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-semibold text-indigo-800">
                  {b.businessType}
                </p>
                <p className="text-xs text-slate-600">
                  Contact: {b.contactPerson} • {b.phone}
                </p>
                <p className="text-xs text-slate-500">
                  {b.city}, {b.state} ({b.deliveryPincode}) • GST: {b.gstNumber}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">
                  ★ {b.rating.toFixed(1)}
                </span>
                <p className="text-[11px] text-slate-500 mt-1">
                  {b.ordersCount} orders
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
