"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { Product, SizeOption } from "@/types/store";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { formatEGP } from "@/lib/utils";
import { DiscountBadge } from "@/components/store/DiscountBadge";

const SIZES: SizeOption[] = ["S", "M", "L", "XL", "XXL"];

export function TiltProductCard({
  product,
  tone = "dark",
}: {
  product: Product;
  tone?: "ivory" | "dark";
}) {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();
  const cardRef = useRef<HTMLDivElement>(null);

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [addedSize, setAddedSize] = useState<SizeOption | null>(null);

  const isIvory = tone === "ivory";

  const effectivePrice = product.sale_price_egp ?? product.price_egp;
  const savedEgp =
    product.sale_price_egp && product.sale_price_egp < product.price_egp
      ? product.price_egp - product.sale_price_egp
      : 0;
  const discountPct =
    savedEgp > 0 ? Math.round((savedEgp / product.price_egp) * 100) : 0;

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
      rotateX: (0.5 - y) * 4,
      rotateY: (x - 0.5) * 4,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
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
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group relative"
    >
      {/* Couture Sharp Architectural Image Frame */}
      <div
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: isHovered
            ? "transform 0.12s ease-out"
            : "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className={`relative overflow-hidden rounded-[2px] ${
          isIvory
            ? "bg-[#e8e4db] ring-1 ring-black/[0.06]"
            : "bg-[#111115] ring-1 ring-white/[0.08]"
        }`}
      >
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-[3/4] w-full overflow-hidden"
        >
          {primaryImage && (
            <Image
              src={primaryImage}
              alt={locale === "ar" ? product.name_ar : product.name_en}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          )}
          {secondaryImage && secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover opacity-0 transition-all duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
            />
          )}

          {/* Couture Split Obsidian & Liquid-Platinum Discount Tag */}
          <DiscountBadge
            discountPct={discountPct}
            isNew={product.is_new_drop}
            className="absolute start-3 top-3 z-10"
          />

          {/* Couture Hover Quick-Add Size Strip */}
          <div className="absolute inset-x-3 bottom-3 z-20 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <div className="grid grid-cols-5 gap-1 rounded-[2px] border border-white/10 bg-black/88 p-1.5 backdrop-blur-md">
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
                    className={`flex h-9 items-center justify-center rounded-[2px] font-mono text-xs font-semibold transition ${
                      isJustAdded
                        ? "bg-emerald-400 text-black"
                        : hasStock
                          ? "text-white hover:bg-white hover:text-black"
                          : "cursor-not-allowed text-white/25 line-through"
                    }`}
                  >
                    {isJustAdded ? <Check className="h-3.5 w-3.5" /> : sz}
                  </button>
                );
              })}
            </div>
          </div>
        </Link>
      </div>

      {/* Editorial Caption Below */}
      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/product/${product.slug}`} className="flex-1">
            <h3
              className={`line-clamp-1 text-[15px] font-medium leading-snug tracking-[-0.01em] transition sm:text-base ${
                isIvory
                  ? "text-[#0b0b0d] group-hover:text-black/65"
                  : "text-white group-hover:text-white/80"
              }`}
            >
              {product.name_en}
            </h3>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 pt-1.5">
            {uniqueColors.slice(0, 3).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className={`h-3 w-3 rounded-full border ${
                  isIvory ? "border-black/20" : "border-white/30"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <span
            className={`font-mono text-sm font-semibold sm:text-[15px] ${
              isIvory ? "text-[#0b0b0d]" : "text-white"
            }`}
          >
            {formatEGP(effectivePrice, "en")}
          </span>
          {savedEgp > 0 && (
            <>
              <span
                className={`font-mono text-xs line-through sm:text-sm ${
                  isIvory ? "text-black/35" : "text-white/40"
                }`}
              >
                {formatEGP(product.price_egp, "en")}
              </span>
              <span className="rounded-[2px] border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-tight text-white/80">
                Save {formatEGP(savedEgp, "en")}
              </span>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
