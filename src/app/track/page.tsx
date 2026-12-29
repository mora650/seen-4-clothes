"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatEGP } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/store";

const PIPELINE: {
  key: OrderStatus;
  label: string;
  desc: string;
}[] = [
  {
    key: "pending",
    label: "Pending Review",
    desc: "Order received. Our team is verifying your details and payment.",
  },
  {
    key: "confirmed",
    label: "Approved & Preparing",
    desc: "Your order is approved and being packed at SEEN 4 Clothes Atelier.",
  },
  {
    key: "shipped",
    label: "Out for Delivery",
    desc: "Your package has been handed to the courier and is on its way to you.",
  },
  {
    key: "delivered",
    label: "Delivered",
    desc: "Delivered successfully. Thank you for wearing SEEN 4 Clothes!",
  },
];

const STATUS_BADGE: Record<OrderStatus, { label: string; className: string }> =
  {
    pending: {
      label: "Pending Review",
      className: "bg-amber-500/20 text-amber-300 border border-amber-400/30",
    },
    confirmed: {
      label: "Approved & Preparing",
      className: "bg-sky-500/20 text-sky-300 border border-sky-400/30",
    },
    shipped: {
      label: "Out for Delivery",
      className: "bg-purple-500/20 text-purple-300 border border-purple-400/30",
    },
    delivered: {
      label: "Delivered",
      className:
        "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30",
    },
    cancelled: {
      label: "Cancelled",
      className: "bg-red-500/20 text-red-300 border border-red-400/30",
    },
  };

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { trackOrder, products, settings } = useStore();
  const { locale } = useLanguage();

  const [orderCode, setOrderCode] = useState(searchParams.get("code") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [result, setResult] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const runLookup = useCallback(
    async (code: string, phoneNum: string, silent = false) => {
      if (!code.trim() || !phoneNum.trim()) return;
      if (!silent) setLoading(true);
      try {
        const found = await trackOrder(code, phoneNum);
        setResult(found);
        setSearched(true);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [trackOrder]
  );

  useEffect(() => {
    const code = searchParams.get("code");
    const ph = searchParams.get("phone");
    if (code && ph) {
      setOrderCode(code);
      setPhone(ph);
      runLookup(code, ph);
    }
  }, [searchParams, runLookup]);

  // Auto-refresh live tracking stage every 15s while an order is being viewed
  useEffect(() => {
    if (!result) return;
    const activeCode = result.order_code;
    const activePhone = result.customer_phone;
    const timer = window.setInterval(() => {
      runLookup(activeCode, activePhone, true);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [result, runLookup]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(orderCode, phone);
  };

  const stageIndex = result
    ? PIPELINE.findIndex((s) => s.key === result.status)
    : -1;
  const activeStageMeta = stageIndex >= 0 ? PIPELINE[stageIndex] : null;
  const statusBadge = result ? STATUS_BADGE[result.status] : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="mb-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
          SEEN LOGISTICS // LIVE STATUS
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Enter your SEEN order code and Egyptian mobile number to view your live delivery stage.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-card mb-8 rounded-3xl p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
              Order Code
            </label>
            <input
              type="text"
              required
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="SEEN-4821"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-sm uppercase text-white focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01012345678"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-sm text-white focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white/90 disabled:opacity-50 sm:w-auto"
          >
            <Search className="h-4 w-4" />
            {loading ? "Checking..." : "Track Now"}
          </button>
        </div>
      </form>

      {/* Not Found */}
      {searched && !result && !loading && (
        <div className="glass-card rounded-3xl p-8 text-center">
          <XCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />
          <p className="text-sm font-semibold text-white">
            No matching order found. Please check your order code and mobile number.
          </p>
        </div>
      )}

      {/* Live Tracking Result */}
      {result && statusBadge && (
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <p className="font-mono text-xs text-white/50">ORDER CODE</p>
              <h2 className="font-display text-2xl font-extrabold text-white">
                {result.order_code}
              </h2>
              <p className="mt-0.5 text-xs text-white/55">
                {result.customer_name} · {result.customer_phone}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  runLookup(result.order_code, result.customer_phone)
                }
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase text-white/75 transition hover:border-white hover:text-white"
              >
                <RefreshCw
                  className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
              <span
                className={`rounded-full px-4 py-1.5 font-mono text-xs font-bold uppercase ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>
          </div>

          {/* 4-Stage Visual Pipeline */}
          {result.status !== "cancelled" ? (
            <div className="my-7">
              <div className="grid grid-cols-4 gap-2">
                {PIPELINE.map((step, idx) => {
                  const done = idx <= stageIndex;
                  const current = idx === stageIndex;
                  const icons = [Clock, CheckCircle2, Truck, Package];
                  const Icon = icons[idx];
                  return (
                    <div key={step.key} className="text-center">
                      <div
                        className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full border transition ${
                          current
                            ? "border-emerald-400 bg-emerald-400 text-black shadow-[0_0_20px_rgba(52,211,153,0.45)]"
                            : done
                              ? "border-white bg-white text-black"
                              : "border-white/15 bg-white/[0.03] text-white/35"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <p
                        className={`font-mono text-[10px] uppercase leading-tight ${
                          current
                            ? "font-bold text-emerald-300"
                            : done
                              ? "font-bold text-white"
                              : "text-white/40"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {activeStageMeta && (
                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-xs text-white/80">
                  <span className="font-semibold text-white">
                    Current Stage:
                  </span>{" "}
                  {activeStageMeta.desc}
                </div>
              )}
            </div>
          ) : (
            <div className="my-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center">
              <XCircle className="mx-auto mb-2 h-7 w-7 text-red-400" />
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-red-300">
                Order Cancelled
              </p>
              <p className="mt-1 text-xs text-red-200/80">
                This order has been cancelled and reserved pieces have been released back to stock. Contact us on WhatsApp if you need assistance.
              </p>
            </div>
          )}

          {/* Ordered Pieces with Photos */}
          <div className="space-y-3 border-t border-white/[0.08] pt-5 text-xs">
            {result.items.map((item) => {
              const matched = products.find(
                (p) => p.id === item.product_id || p.name_en === item.product_name
              );
              const thumb = item.image_url || matched?.images?.[0] || "";
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {thumb && (
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-black">
                        <Image
                          src={thumb}
                          alt={item.product_name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {item.product_name}
                      </p>
                      <p className="font-mono text-[10px] text-white/55">
                        Size {item.size} · {item.color_name} · ×{item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-white">
                    {formatEGP(item.unit_price_egp * item.quantity, locale)}
                  </span>
                </div>
              );
            })}
            <div className="flex justify-between border-t border-white/10 pt-3 text-sm font-bold text-white">
              <span>Total</span>
              <span className="font-mono">
                {formatEGP(result.total_egp, locale)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-white/65">
            <div>
              <p className="font-semibold text-white">
                {result.governorate_name} — {result.city_area}
              </p>
              <p>{result.street_address}</p>
            </div>
            <a
              href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent(
                `Hello SEEN support, inquiring about order ${result.order_code}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] font-bold text-white hover:bg-white hover:text-black"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Support
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center font-mono text-xs text-white/50">
          LOADING TRACKER...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
