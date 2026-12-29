"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Maximize2,
  Rotate3d,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { TiltProductCard } from "@/components/3d/TiltProductCard";
import { DiscountBadge } from "@/components/store/DiscountBadge";
import { formatEGP } from "@/lib/utils";
import type { SizeOption } from "@/types/store";

const SIZE_CHART_CM = [
  { size: "S", chest: 58, length: 68, shoulder: 54 },
  { size: "M", chest: 61, length: 71, shoulder: 56 },
  { size: "L", chest: 64, length: 74, shoulder: 58 },
  { size: "XL", chest: 67, length: 77, shoulder: 60 },
  { size: "XXL", chest: 70, length: 79, shoulder: 62 },
];

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { products, settings } = useStore();
  const { locale, t } = useLanguage();
  const { addItem } = useCart();

  const product = products.find((p) => p.slug === params?.slug);

  const uniqueColors = useMemo(() => {
    if (!product) return [];
    return Array.from(
      new Map(
        product.variants.map((v) => [
          v.color_name,
          { name: v.color_name, hex: v.color_hex },
        ])
      ).values()
    );
  }, [product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>(
    uniqueColors[0]?.name || ""
  );
  const [selectedSize, setSelectedSize] = useState<SizeOption>("L");
  const [studio3DMode, setStudio3DMode] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-28 text-center">
        <h1 className="font-display text-3xl font-bold text-white">
          {t("Piece Not Found", "المنتج غير موجود")}
        </h1>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-black"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Back to Shop", "العودة للمتجر")}
        </Link>
      </div>
    );
  }

  const effectiveColor = selectedColor || uniqueColors[0]?.name || "";
  const activeVariant =
    product.variants.find(
      (v) => v.color_name === effectiveColor && v.size === selectedSize
    ) || product.variants.find((v) => v.size === selectedSize);

  const effectivePrice = product.sale_price_egp ?? product.price_egp;
  const savedEgp =
    product.sale_price_egp && product.sale_price_egp < product.price_egp
      ? product.price_egp - product.sale_price_egp
      : 0;
  const discountPct =
    savedEgp > 0 ? Math.round((savedEgp / product.price_egp) * 100) : 0;
  const stockCount = activeVariant?.stock ?? 0;

  const relatedProducts = products
    .filter((p) => p.is_active && p.id !== product.id)
    .slice(0, 4);

  const handleAddToBag = () => {
    if (!activeVariant || stockCount <= 0) return;
    addItem({
      productId: product.id,
      variantId: activeVariant.id,
      slug: product.slug,
      name_en: product.name_en,
      name_ar: product.name_ar,
      size: activeVariant.size,
      color_name: activeVariant.color_name,
      color_hex: activeVariant.color_hex,
      unit_price_egp: effectivePrice,
      quantity: 1,
      max_stock: activeVariant.stock,
      image_url: product.images[0] || "",
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!studio3DMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({ rx: -y * 22, ry: x * 24 });
  };

  const currentImage = product.images[activeImageIdx] || product.images[0] || "";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/shop"
        className="mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/55 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("Back to Collection", "العودة للتشكيلة")}
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: High-Speed Multi-Angle Gallery + 3D Studio Tilt Toggle */}
        <div className="lg:col-span-7">
          <div
            onMouseMove={handleStageMove}
            onMouseLeave={() => setStageTilt({ rx: 0, ry: 0 })}
            style={{ perspective: 1200 }}
            className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] border border-white/10 bg-[#0d0d12]"
          >
            <div
              style={{
                transform: studio3DMode
                  ? `rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg) scale(1.03)`
                  : "none",
                transition: "transform 0.14s ease-out",
              }}
              className="relative h-full w-full"
            >
              {currentImage && (
                <Image
                  src={currentImage}
                  alt={locale === "ar" ? product.name_ar : product.name_en}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              )}
            </div>

            {/* Top-Left Couture Discount Badge */}
            <DiscountBadge
              discountPct={discountPct}
              isNew={product.is_new_drop}
              size="md"
              className="absolute start-4 top-4 z-10"
            />

            {/* Gallery Action Pills */}
            <div className="absolute end-4 top-4 z-10 flex gap-2">
              <button
                type="button"
                onClick={() => setStudio3DMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] font-bold backdrop-blur-md transition ${
                  studio3DMode
                    ? "bg-white text-black"
                    : "border border-white/20 bg-black/65 text-white hover:border-white/50"
                }`}
              >
                <Rotate3d className="h-3.5 w-3.5" />
                <span>3D TILT</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md hover:border-white/50"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Thumbnail Strip */}
          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition ${
                    activeImageIdx === idx
                      ? "border-white"
                      : "border-white/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Variant Selector */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/50">
            <span>{product.sku}</span>
            <span>•</span>
            <span>{product.fit_type}</span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-white sm:text-5xl">
            {product.name_en}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="font-sans text-2xl font-bold tabular-nums text-white sm:text-3xl">
              {formatEGP(effectivePrice, "en")}
            </span>
            {savedEgp > 0 && (
              <>
                <span className="font-sans text-base tabular-nums text-white/38 line-through">
                  {formatEGP(product.price_egp, "en")}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff3355]/30 bg-[#ff3355]/[0.12] px-3 py-1 font-sans text-xs font-semibold tabular-nums leading-none text-[#ff6b85]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff3355]" />
                  <span>
                    Save {formatEGP(savedEgp, "en")} ({discountPct}%)
                  </span>
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-base leading-relaxed text-white/75">
            {product.description_en}
          </p>

          {/* Color Swatches */}
          <div className="mt-7">
            <p className="mb-2.5 font-mono text-xs uppercase tracking-widest text-white/60">
              {t("Color", "اللون")}:{" "}
              <span className="text-white">{effectiveColor}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {uniqueColors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                    effectiveColor === c.name
                      ? "border-white bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.02] text-white/65 hover:border-white/30"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/30"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector + Size Guide */}
          <div className="mt-7">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-white/60">
                {t("Select Size", "اختر المقاس")}
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-white/75 underline underline-offset-4 hover:text-white"
              >
                <Ruler className="h-3.5 w-3.5" />
                {t("Size Guide", "دليل المقاسات")}
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {(["S", "M", "L", "XL", "XXL"] as SizeOption[]).map((sz) => {
                const variant = product.variants.find(
                  (v) => v.color_name === effectiveColor && v.size === sz
                );
                const available = (variant?.stock ?? 0) > 0;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-xl py-3 font-mono text-xs font-bold transition ${
                      selectedSize === sz
                        ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                        : available
                          ? "border border-white/15 bg-white/[0.03] text-white hover:border-white/40"
                          : "cursor-not-allowed border border-white/5 bg-white/[0.01] text-white/25 line-through"
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>

            {/* Live Stock Urgency Indicator */}
            <div className="mt-3 font-mono text-xs">
              {stockCount === 0 ? (
                <span className="text-red-400">
                  {t("Sold Out in this size", "نفذت الكمية لهذا المقاس")}
                </span>
              ) : stockCount <= 3 ? (
                <span className="text-amber-300">
                  ●{" "}
                  {t(
                    `Low Stock — Only ${stockCount} left in Cairo warehouse!`,
                    `كمية محدودة — متبقي ${stockCount} قطع فقط!`
                  )}
                </span>
              ) : (
                <span className="text-emerald-400">
                  ● {t(`In Stock (${stockCount} ready to ship)`, `متوفر (${stockCount} قطعة جاهزة للشحن)`)}
                </span>
              )}
            </div>
          </div>

          {/* Add to Bag CTA */}
          <button
            type="button"
            disabled={stockCount <= 0}
            onClick={handleAddToBag}
            className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-[2px] bg-white py-4 text-xs font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40 sm:text-[13px]"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" />
                <span>{t("Added to Your Bag", "تمت الإضافة للحقيبة")}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {t("Add to Bag", "أضف إلى الحقيبة")} —{" "}
                  {formatEGP(effectivePrice, locale)}
                </span>
              </>
            )}
          </button>

          {/* Details & Trust */}
          <div className="mt-8 space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 text-xs text-white/65">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-white" />
              <div>
                <p className="font-semibold text-white">
                  {t("Fabric & Care", "الخامة والعناية")}
                </p>
                <p className="mt-0.5">{product.fabric_care}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 border-t border-white/[0.06] pt-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-white" />
              <div>
                <p className="font-semibold text-white">
                  {t("Nationwide Egypt Shipping", "شحن سريع لكل محافظات مصر")}
                </p>
                <p className="mt-0.5">
                  {t(
                    `Free shipping on orders over ${formatEGP(settings.free_shipping_threshold_egp, "en")}. Cash on Delivery, InstaPay & Vodafone Cash supported.`,
                    `شحن مجاني للطلبات فوق ${formatEGP(settings.free_shipping_threshold_egp, "ar")}. متاح الدفع عند الاستلام وإنستاباي وفودافون كاش.`
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Complete the Fit / Related Products */}
      <section className="mt-24 border-t border-white/[0.08] pt-16">
        <h2 className="mb-8 font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl">
          {t("Complete the Fit", "أكمل الإطلالة")}
        </h2>
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
          {relatedProducts.map((p) => (
            <TiltProductCard key={p.id} product={p} tone="dark" />
          ))}
        </div>
      </section>

      {/* Sticky Mobile Bottom Add-to-Bag Bar (iOS & Android Safe-Area Aware) */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#07070a]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-xl sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-white/55">
              {selectedSize} · {effectiveColor}
            </p>
            <p className="font-sans text-base font-bold tabular-nums text-white">
              {formatEGP(effectivePrice, "en")}
            </p>
          </div>
          <button
            type="button"
            disabled={stockCount <= 0}
            onClick={handleAddToBag}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[2px] bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-black transition active:scale-[0.98] disabled:opacity-40"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute end-6 top-6 rounded-full border border-white/20 bg-black/60 p-2.5 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative h-[85vh] w-full max-w-3xl overflow-hidden rounded-3xl">
              <Image
                src={currentImage}
                alt={product.name_en}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeGuideOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel w-full max-w-lg rounded-3xl p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold uppercase text-white">
                    {t("SEEN Size Guide", "دليل مقاسات SEEN")}
                  </h3>
                  <p className="font-mono text-[11px] text-white/50">
                    {product.fit_type}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex rounded-full border border-white/15 p-0.5 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => setUnit("cm")}
                      className={`rounded-full px-2.5 py-1 ${
                        unit === "cm" ? "bg-white text-black" : "text-white/60"
                      }`}
                    >
                      CM
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnit("in")}
                      className={`rounded-full px-2.5 py-1 ${
                        unit === "in" ? "bg-white text-black" : "text-white/60"
                      }`}
                    >
                      IN
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(false)}
                    className="rounded-full border border-white/15 p-1.5 text-white/70 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10">
                <table className="w-full text-center font-mono text-xs">
                  <thead className="bg-white/5 text-white/60">
                    <tr>
                      <th className="py-2.5">SIZE</th>
                      <th className="py-2.5">CHEST</th>
                      <th className="py-2.5">LENGTH</th>
                      <th className="py-2.5">SHOULDER</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-white">
                    {SIZE_CHART_CM.map((row) => {
                      const factor = unit === "in" ? 0.3937 : 1;
                      const fmt = (val: number) =>
                        unit === "in" ? (val * factor).toFixed(1) : val;
                      return (
                        <tr key={row.size}>
                          <td className="py-2.5 font-bold">{row.size}</td>
                          <td className="py-2.5">{fmt(row.chest)}</td>
                          <td className="py-2.5">{fmt(row.length)}</td>
                          <td className="py-2.5">{fmt(row.shoulder)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
