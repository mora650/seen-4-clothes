"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Trash2,
  Truck,
  Upload,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { compressAndUploadImage, formatBytes } from "@/lib/cloudinary";
import {
  buildWhatsAppOrderUrl,
  formatEGP,
  generateOrderCode,
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
} from "@/lib/utils";
import type { Order, PaymentMethod } from "@/types/store";

export default function CheckoutPage() {
  const {
    items,
    subtotalEgp,
    discountEgp,
    appliedCoupon,
    clearCart,
  } = useCart();
  const { shippingRates, settings, createOrder } = useStore();
  const { locale, t } = useLanguage();

  const activeGovs = shippingRates.filter((r) => r.is_active);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [govCode, setGovCode] = useState(activeGovs[0]?.governorate_code || "CAI");
  const [cityArea, setCityArea] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");

  const [receiptUrl, setReceiptUrl] = useState<string>("");
  const [receiptStats, setReceiptStats] = useState<string>("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const selectedGov =
    activeGovs.find((g) => g.governorate_code === govCode) || activeGovs[0];

  const isFreeShipping =
    subtotalEgp >= (settings.free_shipping_threshold_egp || 2500);
  const shippingFee = isFreeShipping ? 0 : selectedGov?.fee_egp ?? 65;
  const totalEgp = Math.max(0, subtotalEgp - discountEgp + shippingFee);

  const handleReceiptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReceipt(true);
    setErrorMsg("");
    try {
      const res = await compressAndUploadImage(
        file,
        undefined,
        undefined,
        "receipt"
      );
      setReceiptUrl(res.url);
      setReceiptStats(
        `${formatBytes(res.originalSize)} → ${formatBytes(res.compressedSize)} WebP (-${res.savedPercent}%)`
      );
    } catch {
      setErrorMsg(t("Failed to upload receipt image.", "فشل رفع صورة الإيصال."));
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (items.length === 0) {
      setErrorMsg(t("Your bag is empty.", "حقيبة التسوق فارغة."));
      return;
    }
    if (!fullName.trim() || !cityArea.trim() || !streetAddress.trim()) {
      setErrorMsg(
        t("Please complete all required delivery fields.", "يرجى ملء جميع بيانات التوصيل المطلوبة.")
      );
      return;
    }
    if (!isValidEgyptianPhone(phone)) {
      setErrorMsg(
        t(
          "Please enter a valid 11-digit Egyptian mobile number (010/011/012/015).",
          "يرجى إدخال رقم موبايل مصري صحيح مكون من 11 رقم (010/011/012/015)."
        )
      );
      return;
    }

    if (paymentMethod !== "cod") {
      if (uploadingReceipt) {
        setErrorMsg("Please wait for the transfer screenshot upload to finish.");
        return;
      }
      if (!receiptUrl) {
        setErrorMsg(
          paymentMethod === "instapay"
            ? "Please upload your InstaPay transfer screenshot before placing the order."
            : "Please upload your Vodafone Cash transfer screenshot before placing the order."
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const orderCode = generateOrderCode();
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        order_code: orderCode,
        customer_name: fullName.trim(),
        customer_phone: normalizeEgyptianPhone(phone),
        customer_email: email.trim() || undefined,
        governorate_code: selectedGov?.governorate_code || "CAI",
        governorate_name:
          locale === "ar"
            ? selectedGov?.governorate_ar || "القاهرة"
            : selectedGov?.governorate_en || "Cairo",
        city_area: cityArea.trim(),
        street_address: streetAddress.trim(),
        notes: notes.trim() || undefined,
        payment_method: paymentMethod,
        payment_receipt_url:
          paymentMethod !== "cod" ? receiptUrl || undefined : undefined,
        subtotal_egp: subtotalEgp,
        shipping_egp: shippingFee,
        discount_egp: discountEgp,
        coupon_code: appliedCoupon?.code,
        total_egp: totalEgp,
        status: "pending",
        stock_deducted: true,
        items: items.map((i, idx) => ({
          id: `oi-${Date.now()}-${idx}`,
          product_id: i.productId,
          variant_id: i.variantId,
          product_name: i.name_en,
          size: i.size,
          color_name: i.color_name,
          unit_price_egp: i.unit_price_egp,
          quantity: i.quantity,
          image_url: i.image_url,
        })),
        created_at: new Date().toISOString(),
      };

      const saved = await createOrder(newOrder);
      clearCart();
      setConfirmedOrder(saved);

      if (settings.auto_open_order_whatsapp !== false) {
        const targetWa =
          settings.order_receiver_whatsapp || settings.whatsapp_number;
        try {
          window.open(
            buildWhatsAppOrderUrl(saved, targetWa, "en"),
            "_blank",
            "noopener,noreferrer"
          );
        } catch {
          // Popup blocker fallback: button remains visible on screen
        }
      }
    } catch {
      setErrorMsg(
        t("Could not place order. Please try again.", "حدث خطأ أثناء تأكيد الطلب. حاول مرة أخرى.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmation Screen
  if (confirmedOrder) {
    const targetWhatsApp =
      settings.order_receiver_whatsapp || settings.whatsapp_number;
    const whatsappUrl = buildWhatsAppOrderUrl(
      confirmedOrder,
      targetWhatsApp,
      "en"
    );

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="glass-card rounded-3xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber-300">
            ORDER RECEIVED · PENDING REVIEW
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-white">
            {confirmedOrder.order_code}
          </h1>
          <p className="mt-2 text-sm text-white/65">
            Thank you for ordering from SEEN 4 clothes (@seenfor.eg). Our team is reviewing your order now — tap below to send your full details on WhatsApp for instant approval.
          </p>

          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-black/40 p-5 text-start text-xs">
            <div className="flex justify-between py-1 text-white/70">
              <span>{t("Customer", "العميل")}</span>
              <span className="font-semibold text-white">
                {confirmedOrder.customer_name} ({confirmedOrder.customer_phone})
              </span>
            </div>
            <div className="flex justify-between py-1 text-white/70">
              <span>{t("Governorate", "المحافظة")}</span>
              <span className="text-white">
                {confirmedOrder.governorate_name} — {confirmedOrder.city_area}
              </span>
            </div>
            {confirmedOrder.payment_receipt_url && (
              <div className="flex justify-between py-1 text-emerald-400">
                <span>Payment Proof</span>
                <span className="font-mono font-semibold">
                  Transfer Screenshot Attached ✓
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-white/10 pt-2.5 mt-2 text-sm font-bold text-white">
              <span>{t("Total Due", "الإجمالي")}</span>
              <span className="font-mono">
                {formatEGP(confirmedOrder.total_egp, locale)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 py-3.5 text-xs font-black uppercase tracking-widest text-black transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4" />
              {t("Confirm via WhatsApp", "تأكيد عبر واتساب")}
            </a>
            <Link
              href={`/track?code=${confirmedOrder.order_code}&phone=${confirmedOrder.customer_phone}`}
              className="flex flex-1 items-center justify-center rounded-full border border-white/20 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-black"
            >
              {t("Track Order", "تتبع الطلب")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-white/[0.08] pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
          SEEN CAIRO // EGYPT CHECKOUT
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
          {t("Express Checkout", "إتمام الطلب السريع")}
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-3xl py-20 text-center">
          <p className="text-sm text-white/65">
            {t("Your bag is currently empty.", "حقيبة التسوق فارغة حالياً.")}
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-black"
          >
            {t("Return to Shop", "العودة للمتجر")}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
          {/* Left: Shipping & Payment Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Customer & Delivery */}
            <div className="glass-card rounded-3xl p-6">
              <h2 className="mb-5 font-display text-lg font-bold uppercase tracking-wide text-white">
                1. {t("Delivery Details (Egypt)", "بيانات التوصيل (مصر)")}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("Full Name *", "الاسم بالكامل *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("Omar Khaled", "عمر خالد")}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("Egyptian Mobile *", "رقم الموبايل المصري *")}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("Governorate *", "المحافظة *")}
                  </label>
                  <select
                    value={govCode}
                    onChange={(e) => setGovCode(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0c0c10] px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {activeGovs.map((gov) => (
                      <option key={gov.id} value={gov.governorate_code}>
                        {locale === "ar" ? gov.governorate_ar : gov.governorate_en}{" "}
                        — {formatEGP(gov.fee_egp, locale)} ({gov.estimated_days})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("City / Area *", "المدينة / المنطقة *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    placeholder={t("Maadi / 5th Settlement / Smouha", "المعادي / التجمع الخامس / سموحة")}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("Street Address / Building / Apt *", "العنوان بالتفصيل *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder={t("Building, Street, Floor, Landmark", "الشارع، رقم العمارة، الدور، علامة مميزة")}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("Email (Optional)", "البريد الإلكتروني (اختياري)")}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                    {t("Delivery Notes (Optional)", "ملاحظات للمندوب (اختياري)")}
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t("Call 30 mins before arrival", "اتصل قبل الوصول بنصف ساعة")}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="glass-card rounded-3xl p-6">
              <h2 className="mb-5 font-display text-lg font-bold uppercase tracking-wide text-white">
                2. {t("Payment Method", "طريقة الدفع")}
              </h2>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "cod" as const,
                    title: t("Cash on Delivery", "الدفع عند الاستلام"),
                    sub: t("Pay courier in cash", "ادفع كاش للمندوب"),
                    icon: Truck,
                  },
                  {
                    id: "instapay" as const,
                    title: "InstaPay",
                    sub: settings.instapay_handle,
                    icon: CreditCard,
                  },
                  {
                    id: "vodafone_cash" as const,
                    title: "Vodafone Cash",
                    sub: settings.vodafone_cash_number,
                    icon: Smartphone,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`rounded-2xl border p-4 text-start transition ${
                        active
                          ? "border-white bg-white/10 text-white"
                          : "border-white/10 bg-white/[0.02] text-white/65 hover:border-white/30"
                      }`}
                    >
                      <Icon className="mb-2 h-5 w-5" />
                      <p className="text-xs font-bold">{opt.title}</p>
                      <p className="mt-0.5 truncate font-mono text-[10px] opacity-70">
                        {opt.sub}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* InstaPay / Vodafone Cash Transfer Account + Copy + Receipt Upload */}
              {paymentMethod !== "cod" && (() => {
                const activeAccount =
                  paymentMethod === "instapay"
                    ? settings.instapay_handle
                    : settings.vodafone_cash_number;
                const handleCopyAccount = async () => {
                  try {
                    await navigator.clipboard.writeText(activeAccount);
                    setCopiedAccount(true);
                    setTimeout(() => setCopiedAccount(false), 1800);
                  } catch {
                    // ignore clipboard failure
                  }
                };
                return (
                  <div className="mt-5 rounded-2xl border border-white/15 bg-black/40 p-4">
                    <p className="text-xs font-semibold text-white">
                      {paymentMethod === "instapay"
                        ? `Transfer ${formatEGP(totalEgp, "en")} via InstaPay to:`
                        : `Transfer ${formatEGP(totalEgp, "en")} via Vodafone Cash to:`}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5">
                      <span className="truncate font-mono text-sm font-bold text-white">
                        {activeAccount}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-black transition hover:bg-white/90"
                      >
                        {copiedAccount ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white">
                        Upload Transfer Screenshot{" "}
                        <span className="text-amber-300">* Required</span>
                      </p>
                      {receiptUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setReceiptUrl("");
                            setReceiptStats("");
                          }}
                          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-red-300 transition hover:text-red-200"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-white/55">
                      After transferring {formatEGP(totalEgp, "en")} above, upload a screenshot of your transfer confirmation to complete your order.
                    </p>

                    {receiptUrl && (
                      <div className="relative mt-3 h-44 w-full overflow-hidden rounded-xl border border-emerald-400/35 bg-black/75">
                        <Image
                          src={receiptUrl}
                          alt="Transfer receipt preview"
                          fill
                          sizes="420px"
                          className="object-contain p-2"
                        />
                        <span className="absolute start-2.5 top-2.5 rounded-full bg-emerald-500/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-black">
                          Receipt Attached ✓
                        </span>
                      </div>
                    )}

                    <label
                      className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3 text-xs font-semibold transition ${
                        receiptUrl
                          ? "border-emerald-400/45 bg-emerald-500/[0.06] text-emerald-200 hover:border-emerald-300"
                          : "border-amber-400/45 bg-amber-500/[0.05] text-white hover:border-amber-300"
                      }`}
                    >
                      {uploadingReceipt ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>
                        {uploadingReceipt
                          ? "Uploading Transfer Screenshot..."
                          : receiptUrl
                            ? "Replace Transfer Screenshot"
                            : "Upload Transfer Screenshot *"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptUpload}
                        className="hidden"
                      />
                    </label>
                    {receiptStats && (
                      <p className="mt-2 font-mono text-[10px] text-emerald-400">
                        {receiptStats}
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="glass-card sticky top-24 rounded-3xl p-6">
              <h2 className="mb-5 font-display text-lg font-bold uppercase tracking-wide text-white">
                {t("Order Summary", "ملخص الطلب")}
              </h2>

              <div className="max-h-72 space-y-3 overflow-y-auto pe-1">
                {items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                  >
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
                      {item.image_url && (
                        <Image
                          src={item.image_url}
                          alt={item.name_en}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="line-clamp-1 font-semibold text-white">
                        {locale === "ar" ? item.name_ar : item.name_en}
                      </p>
                      <p className="font-mono text-[10px] text-white/50">
                        {item.size} / {item.color_name} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-white">
                      {formatEGP(item.unit_price_egp * item.quantity, locale)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-xs">
                <div className="flex justify-between text-white/65">
                  <span>{t("Subtotal", "المجموع الفرعي")}</span>
                  <span className="font-mono">{formatEGP(subtotalEgp, locale)}</span>
                </div>
                {discountEgp > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>
                      {t("Promo", "الخصم")} ({appliedCoupon?.code})
                    </span>
                    <span className="font-mono">-{formatEGP(discountEgp, locale)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/65">
                  <span>
                    {t("Shipping", "الشحن")} (
                    {locale === "ar"
                      ? selectedGov?.governorate_ar
                      : selectedGov?.governorate_en}
                    )
                  </span>
                  <span className="font-mono">
                    {shippingFee === 0
                      ? t("FREE", "مجاني")
                      : formatEGP(shippingFee, locale)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
                  <span>{t("Total", "الإجمالي النهائي")}</span>
                  <span className="font-mono">{formatEGP(totalEgp, locale)}</span>
                </div>
              </div>

              {errorMsg && (
                <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || uploadingReceipt}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-white py-4 text-xs font-black uppercase tracking-[0.2em] text-black transition hover:bg-white/90 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>
                  {submitting
                    ? t("Placing Order...", "جاري تسجيل الطلب...")
                    : t("Place Order Now", "تأكيد الطلب الآن")}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
