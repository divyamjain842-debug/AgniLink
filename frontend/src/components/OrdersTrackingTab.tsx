"use client";

import React, { useState } from "react";
import {
  Truck,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Clock,
  Cpu,
  Loader2,
  ArrowRight,
} from "lucide-react";
import type { OrderRecord, ProduceListing } from "@/types/marketplace";
import {
  updateOrderStatusAction,
  validateProduceRemotelyAction,
} from "@/app/actions/marketplace";

interface OrdersTrackingTabProps {
  orders: OrderRecord[];
  produce: ProduceListing[];
  onRefresh: () => Promise<void>;
}

export function OrdersTrackingTab({
  orders,
  produce,
  onRefresh,
}: OrdersTrackingTabProps) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Remote probe tool
  const [probeProduceId, setProbeProduceId] = useState(
    produce[0]?.id || "prod-101"
  );
  const [probeQty, setProbeQty] = useState(500);
  const [probing, setProbing] = useState(false);
  const [probeOutput, setProbeOutput] = useState<string | null>(null);

  const filteredOrders =
    statusFilter === "All"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const handleStatusUpdate = async (
    orderId: string,
    newStatus: string,
    notes: string
  ) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatusAction(orderId, newStatus, notes);
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRunRemoteProbe = async (e: React.FormEvent) => {
    e.preventDefault();
    setProbing(true);
    try {
      const res = await validateProduceRemotelyAction(probeProduceId, probeQty);
      setProbeOutput(JSON.stringify(res, null, 2));
    } catch (err: unknown) {
      setProbeOutput(
        JSON.stringify(
          { error: err instanceof Error ? err.message : String(err) },
          null,
          2
        )
      );
    } finally {
      setProbing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case "IN_TRANSIT":
        return "bg-amber-100 text-amber-900 border-amber-200";
      case "DELIVERED":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "CANCELLED":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Live B2B Graftcode Verification Panel */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
              <Cpu className="w-4 h-4" />
              Live Backend-to-Backend Graftcode Verification
            </div>
            <h3 className="text-lg font-extrabold">
              Test Remote OrderService (8084) → ProduceService (8080) Call
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Invokes <code className="font-mono text-emerald-300">OrderService.validateProduceAvailabilityRemotely</code>{" "}
              which calls <code className="font-mono text-amber-300">@graft/npm-produce-service</code> over WebSocket.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleRunRemoteProbe}
          className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
        >
          <div className="flex-1">
            <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
              Target Produce Listing
            </label>
            <select
              value={probeProduceId}
              onChange={(e) => setProbeProduceId(e.target.value)}
              className="w-full min-h-[42px] rounded-xl bg-slate-800 border border-slate-700 px-3 text-sm font-semibold text-white"
            >
              {produce.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.cropName} ({p.availableKg.toLocaleString("en-IN")} kg avail) — {p.id}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-44">
            <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
              Requested Qty (kg)
            </label>
            <input
              type="number"
              min={1}
              value={probeQty}
              onChange={(e) => setProbeQty(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-xl bg-slate-800 border border-slate-700 px-3 text-sm font-bold text-white"
            />
          </div>

          <button
            type="submit"
            disabled={probing}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {probing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            Execute Remote Call
          </button>
        </form>

        {probeOutput && (
          <pre className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs font-mono text-emerald-300 overflow-x-auto max-h-56">
            {probeOutput}
          </pre>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold text-slate-900">
          Orders & Escrow Fulfillment ({filteredOrders.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {["All", "CONFIRMED", "IN_TRANSIT", "DELIVERED", "CANCELLED"].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                  statusFilter === st
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                    {order.orderNumber}
                  </span>
                  <span
                    className={`text-xs font-extrabold px-3 py-1 rounded-full border ${getStatusBadge(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {order.paymentStatus}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {order.cropName} — {order.quantityKg.toLocaleString("en-IN")} kg
                </h3>
                <p className="text-xs text-slate-600">
                  Farmer: <strong>{order.farmerName}</strong> <ArrowRight className="w-3 h-3 inline" />{" "}
                  Buyer: <strong>{order.buyerName}</strong>
                </p>
              </div>

              <div className="text-left md:text-right">
                <p className="text-xs text-slate-500 font-semibold">Total Order Value</p>
                <p className="text-2xl font-extrabold text-emerald-800">
                  ₹{order.totalAmount.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-slate-500">
                  ₹{order.unitPrice}/kg • {order.deliveryState}
                </p>
              </div>
            </div>

            {/* Tracking Stage & Timeline */}
            <div className="bg-[#FAF8F4] rounded-xl p-4 border border-slate-200/80 space-y-2.5">
              <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-700" />
                Current Stage: {order.trackingStage}
              </p>
              <div className="space-y-2 pl-2 border-l-2 border-emerald-300">
                {order.trackingUpdates.map((upd, i) => (
                  <div key={i} className="text-xs pl-3 relative">
                    <span className="font-bold text-slate-800">{upd.stage}</span>{" "}
                    <span className="text-slate-400 font-mono text-[11px]">
                      • {new Date(upd.timestamp).toLocaleString("en-IN")}
                    </span>
                    <p className="text-slate-600">{upd.notes}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Fulfillment Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Delivery to: {order.deliveryAddress}
              </div>

              <div className="flex flex-wrap gap-2">
                {order.status === "CONFIRMED" && (
                  <button
                    onClick={() =>
                      handleStatusUpdate(
                        order.id,
                        "IN_TRANSIT",
                        "Dispatched via GPS-tracked agri-logistics carrier."
                      )
                    }
                    disabled={updatingId === order.id}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
                  >
                    <Truck className="w-4 h-4" />
                    Dispatch In-Transit
                  </button>
                )}

                {(order.status === "CONFIRMED" || order.status === "IN_TRANSIT") && (
                  <>
                    <button
                      onClick={() =>
                        handleStatusUpdate(
                          order.id,
                          "DELIVERED",
                          "Buyer hub verified weight & quality. Escrow released & ProduceService stock finalized."
                        )
                      }
                      disabled={updatingId === order.id}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs inline-flex items-center gap-1.5"
                    >
                      <PackageCheck className="w-4 h-4" />
                      Confirm Delivery & Release Escrow
                    </button>

                    <button
                      onClick={() =>
                        handleStatusUpdate(
                          order.id,
                          "CANCELLED",
                          "Order cancelled. Reserved stock restored remotely in ProduceService."
                        )
                      }
                      disabled={updatingId === order.id}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel & Restore Stock
                    </button>
                  </>
                )}

                {order.status === "DELIVERED" && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Fulfilled & Settled
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
