"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { TiltProductCard } from "@/components/3d/TiltProductCard";
import { formatEGP } from "@/lib/utils";
import type { SizeOption } from "@/types/store";

const SIZES: SizeOption[] = ["S", "M", "L", "XL", "XXL"];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategorySlug = searchParams.get("category") || "all";
  const initialDrop = searchParams.get("drop") === "new";

  const { products, categories } = useStore();
  const { locale, t } = useLanguage();

  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string>(initialCategorySlug);
  const [selectedSize, setSelectedSize] = useState<SizeOption | "all">("all");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [onlyNewDrop, setOnlyNewDrop] = useState<boolean>(initialDrop);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">(
    "newest"
  );

  const activeProducts = useMemo(
    () => products.filter((p) => p.is_active),
    [products]
  );

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    activeProducts.forEach((p) =>
      p.variants.forEach((v) => map.set(v.color_name, v.color_hex))
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const catMatch = categories.find((c) => c.slug === selectedCategorySlug);

    return activeProducts
      .filter((p) => {
        if (selectedCategorySlug !== "all" && catMatch) {
          if (p.category_id !== catMatch.id) return false;
        }
        if (onlyNewDrop && !p.is_new_drop) return false;
        const effectivePrice = p.sale_price_egp ?? p.price_egp;
        if (effectivePrice > maxPrice) return false;

        if (selectedSize !== "all") {
          const hasSize = p.variants.some(
            (v) => v.size === selectedSize && v.stock > 0
          );
          if (!hasSize) return false;
        }

        if (selectedColor !== "all") {
          const hasColor = p.variants.some(
            (v) => v.color_name === selectedColor && v.stock > 0
          );
          if (!hasColor) return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchText = `${p.name_en} ${p.name_ar} ${p.sku} ${p.description_en}`.toLowerCase();
          if (!matchText.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priceA = a.sale_price_egp ?? a.price_egp;
        const priceB = b.sale_price_egp ?? b.price_egp;
        if (sortBy === "price-asc") return priceA - priceB;
        if (sortBy === "price-desc") return priceB - priceA;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      });
  }, [
    activeProducts,
    categories,
    selectedCategorySlug,
    onlyNewDrop,
    maxPrice,
    selectedSize,
    selectedColor,
    searchQuery,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setSelectedCategorySlug("all");
    setSelectedSize("all");
    setSelectedColor("all");
    setMaxPrice(3500);
    setOnlyNewDrop(false);
    setSearchQuery("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
            SEEN MEN&apos;S WEAR // CATALOG
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
            {t("Shop Collection", "تسوّق التشكيلة")}
          </h1>
        </div>
        <p className="font-mono text-xs text-white/55">
          {filteredProducts.length} {t("PIECES AVAILABLE", "قطعة متاحة")}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="glass-card mb-8 rounded-2xl p-5">
        <div className="grid gap-4 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Search hoodies, tees, cargos...", "ابحث عن هودي، تيشيرت، كارغو...")}
              className="w-full rounded-xl border border-white/10 bg-black/50 py-2.5 pe-4 ps-10 text-xs text-white placeholder:text-white/35 focus:border-white/35 focus:outline-none"
            />
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "newest" | "price-asc" | "price-desc"
                )
              }
              className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
            >
              <option value="newest">{t("Sort: Newest Drop", "الترتيب: الأحدث")}</option>
              <option value="price-asc">
                {t("Price: Low to High", "السعر: من الأقل للأعلى")}
              </option>
              <option value="price-desc">
                {t("Price: High to Low", "السعر: من الأعلى للأقل")}
              </option>
            </select>
          </div>

          {/* Max Price Slider */}
          <div className="flex flex-col justify-center md:col-span-3">
            <div className="mb-1 flex justify-between font-mono text-[11px] text-white/60">
              <span>{t("Max Price", "أقصى سعر")}</span>
              <span className="text-white">{formatEGP(maxPrice, locale)}</span>
            </div>
            <input
              type="range"
              min={500}
              max={3500}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-white"
            />
          </div>

          {/* New Drop Toggle */}
          <div className="flex items-center justify-end gap-2 md:col-span-2">
            <button
              type="button"
              onClick={() => setOnlyNewDrop((v) => !v)}
              className={`rounded-xl px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase transition ${
                onlyNewDrop
                  ? "bg-white text-black"
                  : "border border-white/10 bg-white/[0.03] text-white/70 hover:text-white"
              }`}
            >
              {t("New Drop", "إصدار جديد")}
            </button>
          </div>
        </div>

        {/* Category, Size & Color Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1.5">
            <SlidersHorizontal className="me-1 h-3.5 w-3.5 text-white/45" />
            <button
              type="button"
              onClick={() => setSelectedCategorySlug("all")}
              className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                selectedCategorySlug === "all"
                  ? "bg-white font-bold text-black"
                  : "border border-white/10 text-white/65 hover:text-white"
              }`}
            >
              {t("All", "الكل")}
            </button>
            {categories
              .filter((c) => c.is_active)
              .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategorySlug(cat.slug)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                    selectedCategorySlug === cat.slug
                      ? "bg-white font-bold text-black"
                      : "border border-white/10 text-white/65 hover:text-white"
                  }`}
                >
                  {locale === "ar" ? cat.name_ar : cat.name_en}
                </button>
              ))}
          </div>

          {/* Sizes */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase text-white/45">
              {t("Size:", "المقاس:")}
            </span>
            {SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() =>
                  setSelectedSize((prev) => (prev === sz ? "all" : sz))
                }
                className={`h-7 w-9 rounded-lg font-mono text-[11px] font-semibold transition ${
                  selectedSize === sz
                    ? "bg-white text-black"
                    : "border border-white/10 bg-white/[0.03] text-white/70 hover:text-white"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          {/* Colors */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase text-white/45">
              {t("Color:", "اللون:")}
            </span>
            {allColors.slice(0, 8).map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() =>
                  setSelectedColor((prev) => (prev === c.name ? "all" : c.name))
                }
                className={`h-6 w-6 rounded-full border-2 transition ${
                  selectedColor === c.name
                    ? "scale-110 border-white"
                    : "border-white/25 hover:border-white/60"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            {(selectedCategorySlug !== "all" ||
              selectedSize !== "all" ||
              selectedColor !== "all" ||
              onlyNewDrop ||
              searchQuery) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ms-2 inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/70 hover:text-white"
              >
                <X className="h-3 w-3" />
                {t("Reset", "مسح")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="glass-card rounded-3xl py-20 text-center">
          <p className="text-base font-semibold text-white">
            {t("No pieces match your filters.", "لا توجد قطع مطابقة لخيارات البحث.")}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-4 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-black"
          >
            {t("Reset Filters", "إعادة ضبط الفلاتر")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <TiltProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 text-center font-mono text-xs text-white/50">
          LOADING SEEN CATALOG...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
