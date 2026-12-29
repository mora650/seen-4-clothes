"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Package,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatEGP } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/store";

const PIPELINE: { key: OrderStatus; en: string; ar: string }[] = [
  { key: "pending", en: "Pending Review", ar: "قيد المراجعة" },
  { key: "confirmed", en: "Approved", ar: "تم التأكيد" },
  { key: "shipped", en: "Shipped", ar: "تم الشحن" },
  { key: "delivered", en: "Delivered", ar: "تم التسليم" },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { trackOrder, orders, settings } = useStore();
  const { locale, t } = useLanguage();

  const [orderCode, setOrderCode] = useState(searchParams.get("code") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [result, setResult] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const runLookup = async (code: string, phoneNum: string) => {
    if (!code.trim() || !phoneNum.trim()) return;
    const found = await trackOrder(code, phoneNum);
    setResult(found);
    setSearched(true);
  };

  useEffect(() => {
    const code = searchParams.get("code");
    const ph = searchParams.get("phone");
    if (code && ph) {
      runLookup(code, ph);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(orderCode, phone);
  };

  const stageIndex = result
    ? PIPELINE.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="mb-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
          SEEN LOGISTICS // LIVE STATUS
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
          {t("Track Your Order", "تتبع طلبك")}
        </h1>
        <p className="mt-2 text-sm text-white/60">
          {t(
            "Enter your SEEN order code and Egyptian mobile number.",
            "أدخل كود الطلب ورقم الموبايل المسجل به الطلب."
          )}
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
              {t("Order Code", "كود الطلب")}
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
              {t("Mobile Number", "رقم الموبايل")}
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

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {orders[0] && (
            <button
              type="button"
              onClick={() => {
                setOrderCode(orders[0].order_code);
                setPhone(orders[0].customer_phone);
              }}
              className="font-mono text-[11px] text-white/50 underline underline-offset-4 hover:text-white"
            >
              {t("Try sample:", "جرب طلب تجريبي:")} {orders[0].order_code}
            </button>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white/90"
          >
            <Search className="h-4 w-4" />
            {t("Track Now", "بحث الآن")}
          </button>
        </div>
      </form>

      {/* Tracking Result */}
      {searched && !result && (
        <div className="glass-card rounded-3xl p-8 text-center">
          <XCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />
          <p className="text-sm font-semibold text-white">
            {t(
              "No matching order found. Please check your code and mobile number.",
              "لم يتم العثور على طلب مطابق. يرجى التأكد من الكود ورقم الموبايل."
            )}
          </p>
        </div>
      )}

      {result && (
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <p className="font-mono text-xs text-white/50">
                {t("ORDER CODE", "كود الطلب")}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-white">
                {result.order_code}
              </h2>
            </div>
            <span
              className={`rounded-full px-4 py-1.5 font-mono text-xs font-bold uppercase ${
                result.status === "cancelled"
                  ? "bg-red-500/20 text-red-300"
                  : result.status === "delivered"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-white/10 text-white"
              }`}
            >
              {result.status}
            </span>
          </div>

          {/* 4-Stage Visual Pipeline */}
          {result.status !== "cancelled" ? (
            <div className="my-8 grid grid-cols-4 gap-2">
              {PIPELINE.map((step, idx) => {
                const done = idx <= stageIndex;
                const icons = [Clock, CheckCircle2, Truck, Package];
                const Icon = icons[idx];
                return (
                  <div key={step.key} className="text-center">
                    <div
                      className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full border transition ${
                        done
                          ? "border-white bg-white text-black"
                          : "border-white/15 bg-white/[0.03] text-white/35"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <p
                      className={`font-mono text-[10px] uppercase ${
                        done ? "font-bold text-white" : "text-white/40"
                      }`}
                    >
                      {locale === "ar" ? step.ar : step.en}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="my-6 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-center text-xs text-red-300">
              {t(
                "This order was cancelled and reserved stock has been released.",
                "تم إلغاء هذا الطلب وإعادة الكمية للمخزون."
              )}
            </div>
          )}

          {/* Items & Shipping */}
          <div className="space-y-2 border-t border-white/[0.08] pt-5 text-xs">
            {result.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between text-white/80"
              >
                <span>
                  {item.product_name} ({item.size} / {item.color_name}) ×{" "}
                  {item.quantity}
                </span>
                <span className="font-mono">
                  {formatEGP(item.unit_price_egp * item.quantity, locale)}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-white/10 pt-3 text-sm font-bold text-white">
              <span>{t("Total", "الإجمالي")}</span>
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
              {t("WhatsApp Support", "دعم واتساب")}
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
