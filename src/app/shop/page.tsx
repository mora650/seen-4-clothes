"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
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
  const [filtersOpen, setFiltersOpen] = useState(false);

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

  const activeFilterCount =
    (selectedSize !== "all" ? 1 : 0) +
    (selectedColor !== "all" ? 1 : 0) +
    (maxPrice < 3500 ? 1 : 0) +
    (onlyNewDrop ? 1 : 0);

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
          const matchText =
            `${p.name_en} ${p.name_ar} ${p.sku} ${p.description_en}`.toLowerCase();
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
    <div className="min-h-screen bg-[#f4f1ea] text-[#0b0b0d]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Editorial Didone Header */}
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-black/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-black/45">
              SEEN 4 CLOTHES // ARCHIVE
            </p>
            <h1 className="mt-2 font-display text-4xl font-normal tracking-[-0.02em] text-[#0b0b0d] sm:text-6xl">
              {t("The", "تشكيلة")}{" "}
              <span className="italic">{t("Collection", "المتجر")}</span>
            </h1>
          </div>
          <p className="font-mono text-xs text-black/50">
            {filteredProducts.length} {t("Pieces", "قطعة")}
          </p>
        </div>

        {/* Clean Single-Row Toolbar */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* Minimal Underline Category Tabs */}
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug("all")}
              className={`border-b pb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                selectedCategorySlug === "all"
                  ? "border-[#0b0b0d] text-[#0b0b0d]"
                  : "border-transparent text-black/45 hover:text-black"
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
                  className={`border-b pb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                    selectedCategorySlug === cat.slug
                      ? "border-[#0b0b0d] text-[#0b0b0d]"
                      : "border-transparent text-black/45 hover:text-black"
                  }`}
                >
                  {locale === "ar" ? cat.name_ar : cat.name_en}
                </button>
              ))}
          </div>

          {/* Search, Sort & Collapsible Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("Search pieces...", "ابحث...")}
                className="w-full rounded-[2px] border border-black/15 bg-transparent py-2 pe-3 ps-9 text-xs text-[#0b0b0d] placeholder:text-black/40 focus:border-black focus:outline-none"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "newest" | "price-asc" | "price-desc"
                )
              }
              className="rounded-[2px] border border-black/15 bg-[#f4f1ea] px-3.5 py-2 text-xs text-[#0b0b0d] focus:border-black focus:outline-none"
            >
              <option value="newest">{t("Newest", "الأحدث")}</option>
              <option value="price-asc">{t("Price: Low–High", "الأقل سعراً")}</option>
              <option value="price-desc">{t("Price: High–Low", "الأعلى سعراً")}</option>
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-wider transition ${
                filtersOpen || activeFilterCount > 0
                  ? "border-[#0b0b0d] bg-[#0b0b0d] text-[#f4f1ea]"
                  : "border-black/15 text-[#0b0b0d] hover:border-black"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t("Filters", "فلاتر")}</span>
              {activeFilterCount > 0 && (
                <span className="font-mono text-[10px]">
                  ({activeFilterCount})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Sharp Filter Panel */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mb-12 grid gap-6 rounded-[2px] border border-black/10 bg-[#ebe7de] p-6 sm:grid-cols-3">
                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-black/50">
                    {t("Size", "المقاس")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setSelectedSize((prev) => (prev === sz ? "all" : sz))
                        }
                        className={`h-8 w-10 rounded-[2px] font-mono text-xs transition ${
                          selectedSize === sz
                            ? "bg-[#0b0b0d] font-bold text-[#f4f1ea]"
                            : "border border-black/15 text-black/70 hover:border-black"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-black/50">
                    {t("Color", "اللون")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {allColors.slice(0, 10).map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        title={c.name}
                        onClick={() =>
                          setSelectedColor((prev) =>
                            prev === c.name ? "all" : c.name
                          )
                        }
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          selectedColor === c.name
                            ? "scale-110 border-[#0b0b0d]"
                            : "border-black/20 hover:border-black"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3">
                  <div>
                    <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-widest text-black/50">
                      <span>{t("Max Price", "أقصى سعر")}</span>
                      <span className="font-semibold text-[#0b0b0d]">
                        {formatEGP(maxPrice, locale)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={3500}
                      step={100}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full accent-[#0b0b0d]"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-black/75">
                      <input
                        type="checkbox"
                        checked={onlyNewDrop}
                        onChange={(e) => setOnlyNewDrop(e.target.checked)}
                        className="accent-[#0b0b0d]"
                      />
                      {t("New Arrivals Only", "الجديد فقط")}
                    </label>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-black/60 hover:text-black"
                    >
                      <X className="h-3 w-3" /> {t("Reset", "مسح")}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spacious 3-Column Editorial Gallery */}
        {filteredProducts.length === 0 ? (
          <div className="border border-black/10 py-24 text-center">
            <p className="text-sm text-black/60">
              {t(
                "No pieces match your selection.",
                "لا توجد قطع مطابقة لخيارات البحث."
              )}
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-[2px] bg-[#0b0b0d] px-7 py-3 text-[11px] font-semibold uppercase tracking-widest text-[#f4f1ea]"
            >
              {t("Reset Filters", "إعادة ضبط")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <TiltProductCard
                key={product.id}
                product={product}
                tone="ivory"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f1ea] py-24 text-center font-mono text-xs text-black/45">
          LOADING COLLECTION...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
