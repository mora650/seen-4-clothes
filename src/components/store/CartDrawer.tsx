"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatEGP } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotalEgp,
    discountEgp,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    freeShippingRemaining,
    freeShippingProgress,
  } = useCart();
  const { locale, isRTL, t } = useLanguage();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCouponCode(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="no-print fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: isRTL ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-s border-white/10 bg-[#09090d] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-white" />
                <h2 className="font-display text-base font-bold uppercase tracking-[0.16em] text-white">
                  {t("Your Bag", "حقيبة التسوق")}
                </h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-xs text-white/80">
                  {items.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close bag"
                className="rounded-full border border-white/10 p-2 text-white/70 transition hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Shipping Progress Bar */}
            <div className="border-b border-white/[0.06] bg-white/[0.02] px-6 py-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-white/80">
                  <Truck className="h-3.5 w-3.5 text-white/70" />
                  {freeShippingRemaining > 0
                    ? t(
                        `Add ${formatEGP(freeShippingRemaining, "en")} for FREE Egypt Shipping`,
                        `أضف ${formatEGP(freeShippingRemaining, "ar")} للحصول على شحن مجاني`
                      )
                    : t(
                        "You unlocked FREE Shipping across Egypt!",
                        "مبروك! حصلت على شحن مجاني لكل محافظات مصر"
                      )}
                </span>
                <span className="font-mono text-[11px] text-white/60">
                  {freeShippingProgress}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${freeShippingProgress}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-white/60 via-white to-emerald-300"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
                    <ShoppingBag className="h-7 w-7 text-white/40" />
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {t("Your bag is empty", "حقيبة التسوق فارغة")}
                  </p>
                  <p className="mt-1 text-xs text-white/50">
                    {t(
                      "Explore Drop 04 heavyweight essentials.",
                      "اكتشف تشكيلة دروب 04 الجديدة الآن."
                    )}
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-5 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-black"
                  >
                    {t("Explore Shop", "تصفح المتجر")}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3"
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-white/5">
                        {item.image_url && (
                          <Image
                            src={item.image_url}
                            alt={item.name_en}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="line-clamp-1 text-xs font-semibold text-white hover:underline"
                            >
                              {locale === "ar" ? item.name_ar : item.name_en}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              aria-label="Remove item"
                              className="text-white/40 transition hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-white/55">
                            <span>{item.size}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <span
                                className="inline-block h-2.5 w-2.5 rounded-full border border-white/25"
                                style={{ backgroundColor: item.color_hex }}
                              />
                              {item.color_name}
                            </span>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-white/10 bg-black/50">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity - 1)
                              }
                              className="px-2.5 py-1 text-white/70 hover:text-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2 font-mono text-xs text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity + 1)
                              }
                              className="px-2.5 py-1 text-white/70 hover:text-white"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="font-mono text-xs font-bold text-white">
                            {formatEGP(item.unit_price_egp * item.quantity, locale)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer / Coupon & Checkout */}
            {items.length > 0 && (
              <div className="border-t border-white/[0.08] bg-[#07070a] p-6">
                {/* Promo Code */}
                <form onSubmit={handleApplyCoupon} className="mb-4 flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={t("Promo code (e.g. SEEN10)", "كود خصم (مثال: SEEN10)")}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pe-3 ps-9 font-mono text-xs text-white placeholder:text-white/35 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl border border-white/15 bg-white/10 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-black"
                  >
                    {t("Apply", "تطبيق")}
                  </button>
                </form>

                {couponFeedback && (
                  <p
                    className={`mb-3 text-xs ${
                      couponFeedback.ok ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}

                {appliedCoupon && (
                  <div className="mb-3 flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                    <span className="font-mono font-semibold">
                      {appliedCoupon.code} (-{formatEGP(discountEgp, locale)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-white/60 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-white/60">
                    <span>{t("Subtotal", "المجموع الفرعي")}</span>
                    <span className="font-mono">{formatEGP(subtotalEgp, locale)}</span>
                  </div>
                  {discountEgp > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>{t("Discount", "الخصم")}</span>
                      <span className="font-mono">-{formatEGP(discountEgp, locale)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1.5 text-sm font-bold text-white">
                    <span>{t("Estimated Total", "الإجمالي التقديري")}</span>
                    <span className="font-mono">
                      {formatEGP(Math.max(0, subtotalEgp - discountEgp), locale)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-black uppercase tracking-[0.18em] text-black transition hover:bg-white/90"
                >
                  <span>{t("Proceed to Checkout", "إتمام الطلب")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
