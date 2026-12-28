"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Eye,
  MessageCircle,
  Printer,
  Search,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/store/BrandLogo";
import {
  buildCustomerFollowUpWhatsApp,
  formatEGP,
} from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/store";

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-amber-500/20 text-amber-300",
  confirmed: "bg-sky-500/20 text-sky-300",
  shipped: "bg-purple-500/20 text-purple-300",
  delivered: "bg-emerald-500/20 text-emerald-300",
  cancelled: "bg-red-500/20 text-red-300",
};

export function AdminOrdersTab() {
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return `${o.order_code} ${o.customer_name} ${o.customer_phone}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order code, phone, or name..."
            className="w-full rounded-xl border border-white/10 bg-black/50 py-2.5 pe-4 ps-10 text-xs text-white focus:border-white/35 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase ${
              statusFilter === "all"
                ? "bg-white font-bold text-black"
                : "border border-white/10 text-white/65"
            }`}
          >
            All ({orders.length})
          </button>
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase ${
                statusFilter === st
                  ? "bg-white font-bold text-black"
                  : "border border-white/10 text-white/65"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="no-print overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0b0b10]">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-[10px] uppercase tracking-wider text-white/50">
            <tr>
              <th className="px-4 py-3 text-start">Order Code</th>
              <th className="px-4 py-3 text-start">Customer</th>
              <th className="px-4 py-3 text-start">Governorate</th>
              <th className="px-4 py-3 text-start">Payment</th>
              <th className="px-4 py-3 text-start">Total</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-mono font-bold text-white">
                  {o.order_code}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-white">{o.customer_name}</p>
                  <p className="font-mono text-[10px] text-white/50">
                    {o.customer_phone}
                  </p>
                </td>
                <td className="px-4 py-3 text-white/75">
                  {o.governorate_name} — {o.city_area}
                </td>
                <td className="px-4 py-3 font-mono uppercase text-white/70">
                  {o.payment_method.replace("_", " ")}
                </td>
                <td className="px-4 py-3 font-mono font-bold text-white">
                  {formatEGP(o.total_egp)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${STATUS_COLORS[o.status]}`}
                  >
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-end">
                  <div className="inline-flex items-center gap-1.5">
                    <a
                      href={buildCustomerFollowUpWhatsApp(o)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="WhatsApp Customer"
                      className="rounded-lg border border-emerald-500/30 p-1.5 text-emerald-400 hover:bg-emerald-500/20"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white hover:text-black"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Manage
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail & Printable Slip Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b0b10] p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="mb-2">
                  <BrandLogo size="sm" className="print:hidden" />
                  <BrandLogo size="sm" variant="dark" className="hidden print:inline-flex" />
                </div>
                <p className="font-mono text-[10px] uppercase text-white/50">
                  SEEN 4 CLOTHES — ORDER SLIP
                </p>
                <h2 className="font-display text-2xl font-extrabold text-white">
                  {selectedOrder.order_code}
                </h2>
              </div>
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-bold text-white hover:bg-white hover:text-black"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Slip
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-full border border-white/15 p-2 text-white/70 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* One-Click Status Pipeline */}
            <div className="no-print mb-6">
              <p className="mb-2 font-mono text-[10px] uppercase text-white/55">
                Update Order Status (Cancelling auto-restores variant stock)
              </p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, st)}
                    className={`rounded-full px-4 py-2 font-mono text-xs font-bold uppercase transition ${
                      selectedOrder.status === st
                        ? "bg-white text-black"
                        : "border border-white/15 text-white/70 hover:border-white"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Info */}
            <div className="mb-5 grid gap-3 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] uppercase text-white/45">
                  Customer
                </p>
                <p className="mt-1 font-bold text-white">
                  {selectedOrder.customer_name}
                </p>
                <p className="font-mono text-white/75">
                  {selectedOrder.customer_phone}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-white/45">
                  Delivery Address
                </p>
                <p className="mt-1 text-white">
                  {selectedOrder.governorate_name} — {selectedOrder.city_area}
                </p>
                <p className="text-white/70">{selectedOrder.street_address}</p>
              </div>
            </div>

            {/* Items */}
            <div className="mb-5 space-y-2 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs">
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-1"
                >
                  <span className="text-white">
                    {item.product_name} ({item.size} / {item.color_name}) ×{" "}
                    {item.quantity}
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {formatEGP(item.unit_price_egp * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="border-t border-white/10 pt-3 mt-2 space-y-1">
                <div className="flex justify-between text-white/60">
                  <span>Shipping</span>
                  <span className="font-mono">
                    {formatEGP(selectedOrder.shipping_egp)}
                  </span>
                </div>
                {selectedOrder.discount_egp > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({selectedOrder.coupon_code})</span>
                    <span className="font-mono">
                      -{formatEGP(selectedOrder.discount_egp)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white pt-1">
                  <span>Total ({selectedOrder.payment_method.toUpperCase()})</span>
                  <span className="font-mono">
                    {formatEGP(selectedOrder.total_egp)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Receipt Preview if uploaded */}
            {selectedOrder.payment_receipt_url && (
              <div className="mb-5 rounded-2xl border border-white/10 p-4">
                <p className="mb-2 font-mono text-[10px] uppercase text-white/55">
                  Payment Receipt Screenshot
                </p>
                <div className="relative h-56 w-full overflow-hidden rounded-xl bg-black">
                  <Image
                    src={selectedOrder.payment_receipt_url}
                    alt="Payment receipt"
                    fill
                    sizes="500px"
                    className="object-contain"
                  />
                </div>
              </div>
            )}

            <div className="no-print flex justify-end">
              <a
                href={buildCustomerFollowUpWhatsApp(selectedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-xs font-black uppercase tracking-widest text-black hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Customer Update
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
