"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, ShoppingBag } from "lucide-react";
import type { Product, SizeOption } from "@/types/store";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { formatEGP } from "@/lib/utils";

const SIZES: SizeOption[] = ["S", "M", "L", "XL", "XXL"];

export function TiltProductCard({ product }: { product: Product }) {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();
  const cardRef = useRef<HTMLDivElement>(null);

  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
  });
  const [isHovered, setIsHovered] = useState(false);
  const [addedSize, setAddedSize] = useState<SizeOption | null>(null);

  const effectivePrice = product.sale_price_egp ?? product.price_egp;
  const discountPct =
    product.sale_price_egp && product.sale_price_egp < product.price_egp
      ? Math.round(
          ((product.price_egp - product.sale_price_egp) / product.price_egp) *
            100
        )
      : 0;

  const uniqueColors = Array.from(
    new Map(
      product.variants.map((v) => [
        v.color_name,
        { name: v.color_name, hex: v.color_hex },
      ])
    ).values()
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 10,
      rotateY: (x - 0.5) * 10,
      glareX: x * 100,
      glareY: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const handleQuickAdd = (e: React.MouseEvent, size: SizeOption) => {
    e.preventDefault();
    e.stopPropagation();
    const variant =
      product.variants.find((v) => v.size === size && v.stock > 0) ||
      product.variants.find((v) => v.size === size);
    if (!variant || variant.stock <= 0) return;

    addItem({
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      name_en: product.name_en,
      name_ar: product.name_ar,
      size: variant.size,
      color_name: variant.color_name,
      color_hex: variant.color_hex,
      unit_price_egp: effectivePrice,
      quantity: 1,
      max_stock: variant.stock,
      image_url: product.images[0] || "",
    });
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1300);
  };

  const primaryImage = product.images[0] || "";
  const secondaryImage = product.images[1] || primaryImage;

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200 }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: isHovered
            ? "transform 0.08s ease-out"
            : "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0a0a0f] shadow-[0_24px_60px_rgba(0,0,0,0.62)] transition-colors duration-300 group-hover:border-white/25"
      >
        {/* Dynamic Specular Chrome Glare */}
        <div
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: isHovered ? 0.55 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.2), transparent 55%)`,
          }}
        />

        {/* Image Stage */}
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-[3/4] w-full overflow-hidden bg-[#121218]"
        >
          {primaryImage && (
            <Image
              src={primaryImage}
              alt={locale === "ar" ? product.name_ar : product.name_en}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
          )}
          {secondaryImage && secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              className="object-cover opacity-0 transition-all duration-700 group-hover:scale-[1.06] group-hover:opacity-100"
            />
          )}

          {/* Editorial Studio Vignette & Inner Specular Ring */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-black/25" />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />

          {/* Top Chrome Badges */}
          <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {product.is_new_drop && (
                <span className="rounded-full border border-white/20 bg-black/75 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                  {t("NEW DROP", "إصدار جديد")}
                </span>
              )}
              {discountPct > 0 && (
                <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[9px] font-black uppercase tracking-wider text-black">
                  -{discountPct}%
                </span>
              )}
            </div>

            <span className="flex h-7 w-7 translate-y-1 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Hover Quick-Add Size Bar */}
          <div className="absolute inset-x-3 bottom-3 z-30 translate-y-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <div className="glass-panel rounded-2xl p-2.5 shadow-2xl">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-white/75">
                <span className="flex items-center gap-1">
                  <ShoppingBag className="h-3 w-3" />
                  {t("Quick Add", "إضافة سريعة")}
                </span>
                <span className="text-white/45">{product.fit_type.split(" ")[0]}</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {SIZES.map((sz) => {
                  const hasStock = product.variants.some(
                    (v) => v.size === sz && v.stock > 0
                  );
                  const isJustAdded = addedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!hasStock}
                      onClick={(e) => handleQuickAdd(e, sz)}
                      className={`flex h-7 items-center justify-center rounded-lg font-mono text-[11px] font-bold transition ${
                        isJustAdded
                          ? "bg-emerald-400 text-black"
                          : hasStock
                            ? "bg-white/10 text-white hover:bg-white hover:text-black"
                            : "cursor-not-allowed bg-white/5 text-white/25 line-through"
                      }`}
                    >
                      {isJustAdded ? <Check className="h-3.5 w-3.5" /> : sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Link>

        {/* Product Info */}
        <div className="p-4 pt-3.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
              {product.sku}
            </span>
            <div className="flex items-center gap-1.5">
              {uniqueColors.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="h-3 w-3 rounded-full border border-white/30 shadow-sm"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <Link href={`/product/${product.slug}`}>
            <h3 className="min-h-[2.5rem] line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-white transition group-hover:text-white/80">
              {locale === "ar" ? product.name_ar : product.name_en}
            </h3>
          </Link>

          <div className="mt-2.5 flex items-baseline justify-between border-t border-white/[0.06] pt-2.5">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-sm font-bold text-white">
                {formatEGP(effectivePrice, locale)}
              </span>
              {product.sale_price_egp &&
                product.sale_price_egp < product.price_egp && (
                  <span className="font-mono text-[11px] text-white/35 line-through">
                    {formatEGP(product.price_egp, locale)}
                  </span>
                )}
            </div>
            <span className="font-mono text-[9px] uppercase tracking-widest text-white/40">
              {t("IN STOCK", "متوفر")}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
