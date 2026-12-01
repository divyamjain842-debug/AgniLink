"use client";

import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Cpu,
  Scale,
  MapPin,
} from "lucide-react";
import type { ProduceListing, BuyerProfile } from "@/types/marketplace";
import {
  validateProduceRemotelyAction,
  createOrderAction,
} from "@/app/actions/marketplace";

interface OrderModalProps {
  produce: ProduceListing | null;
  buyers: BuyerProfile[];
  onClose: () => void;
  onOrderCreated: () => Promise<void>;
}

export function OrderModal({
  produce,
  buyers,
  onClose,
  onOrderCreated,
}: OrderModalProps) {
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>(
    buyers[0]?.id || "byr-201"
  );
  const [quantityKg, setQuantityKg] = useState<number>(
    produce ? Math.min(produce.minOrderKg || 500, produce.availableKg || 500) : 500
  );
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    buyers[0]?.address || "Hub Warehouse Destination"
  );
  const [deliveryState, setDeliveryState] = useState<string>(
    buyers[0]?.state || "Delhi NCR"
  );

  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    reason: string;
    channel?: string;
    host?: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!produce) return null;

  const selectedBuyer = buyers.find((b) => b.id === selectedBuyerId) || buyers[0];
  const totalAmount = Number((quantityKg * produce.pricePerKg).toFixed(2));

  const handleBuyerChange = (buyerId: string) => {
    setSelectedBuyerId(buyerId);
    const b = buyers.find((x) => x.id === buyerId);
    if (b) {
      setDeliveryAddress(`${b.address}, ${b.city}`);
      setDeliveryState(b.state);
    }
  };

  const handleRemoteValidate = async () => {
    setValidating(true);
    setError(null);
    try {
      const res = await validateProduceRemotelyAction(produce.id, quantityKg);
      setValidationResult({
        valid: res.remoteValidation.valid,
        reason: res.remoteValidation.reason,
        channel: res.remoteValidation._invocationMetadata?.channel,
        host: res.remoteValidation._invocationMetadata?.host,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Remote validation failed");
    } finally {
      setValidating(false);
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createOrderAction({
        produceId: produce.id,
        quantityKg,
        buyerId: selectedBuyerId,
        buyerName: selectedBuyer?.companyName || "Verified Buyer",
        buyerPhone: selectedBuyer?.phone || "+91-90000-00000",
        deliveryAddress,
        deliveryState,
        unitPrice: produce.pricePerKg,
      });
      await onOrderCreated();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-emerald-800 text-white flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-200 font-semibold">
              Direct Escrow Procurement
            </p>
            <h3 className="text-xl font-bold">{produce.cropName}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-emerald-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirmOrder} className="p-6 space-y-5 overflow-y-auto">
          <div className="grid grid-cols-3 gap-3 bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
            <div>
              <p className="text-xs text-slate-600 font-medium">Farmgate Price</p>
              <p className="text-lg font-extrabold text-emerald-800">
                ₹{produce.pricePerKg.toFixed(2)}/kg
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600 font-medium">Available Stock</p>
              <p className="text-lg font-extrabold text-slate-900">
                {produce.availableKg.toLocaleString("en-IN")} kg
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600 font-medium">Farmer / Mandi</p>
              <p className="text-sm font-bold text-slate-800 truncate">
                {produce.farmerName}
              </p>
              <p className="text-xs text-slate-500 truncate">{produce.locationMandi}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Ordering Buyer Profile
            </label>
            <select
              value={selectedBuyerId}
              onChange={(e) => handleBuyerChange(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {buyers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.companyName} ({b.city}, {b.state})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Order Quantity (kg)
              </label>
              <div className="relative">
                <Scale className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="number"
                  min={1}
                  max={produce.availableKg + 50000}
                  value={quantityKg}
                  onChange={(e) => {
                    setQuantityKg(Number(e.target.value));
                    setValidationResult(null);
                  }}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Min recommended: {produce.minOrderKg} kg
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-center">
              <span className="text-xs text-slate-500 font-medium">
                Escrow Total Amount
              </span>
              <span className="text-2xl font-extrabold text-slate-900">
                ₹{totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Delivery Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Destination State
              </label>
              <input
                type="text"
                value={deliveryState}
                onChange={(e) => setDeliveryState(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Live Remote Graftcode Validation Step */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-700" />
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wide">
                  Remote Graftcode Stock Verification
                </span>
              </div>
              <button
                type="button"
                onClick={handleRemoteValidate}
                disabled={validating}
                className="px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {validating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                Verify Remotely
              </button>
            </div>
            <p className="text-xs text-indigo-800">
              Triggers <code className="font-mono bg-white/80 px-1 rounded">OrderService</code> (8084) →{" "}
              <code className="font-mono bg-white/80 px-1 rounded">@graft/npm-produce-service</code> →{" "}
              <code className="font-mono bg-white/80 px-1 rounded">ProduceService</code> (8080) over WebSocket.
            </p>
            {validationResult && (
              <div
                className={`p-3 rounded-lg text-xs font-semibold flex items-start gap-2 ${
                  validationResult.valid
                    ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                    : "bg-red-100 text-red-900 border border-red-300"
                }`}
              >
                {validationResult.valid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <p>{validationResult.reason}</p>
                  {validationResult.channel && (
                    <p className="font-mono text-[11px] opacity-80 mt-0.5">
                      Channel: {validationResult.channel} ({validationResult.host})
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Reserving via Graftcode...
                </>
              ) : (
                <>
                  Confirm Escrow Order
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
