"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { TiltProductCard } from "@/components/3d/TiltProductCard";
import { formatEGP } from "@/lib/utils";
import type { SizeOption } from "@/types/store";

const SIZES: SizeOption[] = ["S", "M", "L", "XL", "XXL"];
const PAGE_SIZE = 24;

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategorySlug = searchParams.get("category") || "all";
  const initialDrop = searchParams.get("drop") === "new";
  const initialQuery = searchParams.get("q") || "";

  const { products, categories } = useStore();
  const { locale, t } = useLanguage();

  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string>(initialCategorySlug);
  const [selectedSize, setSelectedSize] = useState<SizeOption | "all">("all");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [onlyNewDrop, setOnlyNewDrop] = useState<boolean>(initialDrop);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">(
    "newest"
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    selectedCategorySlug,
    onlyNewDrop,
    maxPrice,
    selectedSize,
    selectedColor,
    searchQuery,
    sortBy,
  ]);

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
    <div className="min-h-screen bg-[#050507] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        {/* Editorial Didone Header */}
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-white/[0.08] pb-6 sm:mb-12 sm:gap-4 sm:pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/50">
              SEEN 4 CLOTHES // ARCHIVE
            </p>
            <h1 className="mt-2 font-display text-4xl font-normal leading-[1.1] tracking-[-0.02em] text-white sm:text-6xl">
              The <span className="italic text-chrome">Collection</span>
            </h1>
          </div>
          <p className="font-mono text-sm text-white/55">
            {filteredProducts.length} Pieces
          </p>
        </div>

        {/* Clean Responsive Toolbar */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:gap-6 lg:flex-row lg:items-center">
          <div className="no-scrollbar -mx-4 flex items-center gap-5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-6 sm:overflow-visible sm:px-0">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug("all")}
              className={`shrink-0 whitespace-nowrap border-b-2 pb-2 text-xs font-medium uppercase tracking-[0.14em] transition sm:text-sm ${
                selectedCategorySlug === "all"
                  ? "border-white text-white"
                  : "border-transparent text-white/55 hover:text-white"
              }`}
            >
              All
            </button>
            {categories
              .filter((c) => c.is_active)
              .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategorySlug(cat.slug)}
                  className={`shrink-0 whitespace-nowrap border-b-2 pb-2 text-xs font-medium uppercase tracking-[0.14em] transition sm:text-sm ${
                    selectedCategorySlug === cat.slug
                      ? "border-white text-white"
                      : "border-transparent text-white/55 hover:text-white"
                  }`}
                >
                  {cat.name_en}
                </button>
              ))}
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pieces..."
                className="w-full rounded-[2px] border border-white/15 bg-white/[0.03] py-2.5 pe-3.5 ps-10 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
              />
            </div>

            <div className="flex w-full items-center gap-2.5 sm:w-auto">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "newest" | "price-asc" | "price-desc"
                  )
                }
                className="flex-1 rounded-[2px] border border-white/15 bg-[#0b0b10] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none sm:flex-none sm:px-4"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low–High</option>
                <option value="price-desc">Price: High–Low</option>
              </select>

              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-[2px] border px-4 py-2.5 text-xs font-medium uppercase tracking-wider transition sm:text-[13px] ${
                  filtersOpen || activeFilterCount > 0
                    ? "border-white bg-white text-black"
                    : "border-white/15 text-white hover:border-white"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="font-mono text-xs">
                    ({activeFilterCount})
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Dark Filter Panel */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mb-12 grid gap-6 rounded-[2px] border border-white/10 bg-[#0b0b10] p-6 sm:grid-cols-3">
                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-white/45">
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
                            ? "bg-white font-bold text-black"
                            : "border border-white/15 text-white/65 hover:border-white"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-white/45">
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
                            ? "scale-110 border-white"
                            : "border-white/25 hover:border-white"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3">
                  <div>
                    <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-widest text-white/45">
                      <span>{t("Max Price", "أقصى سعر")}</span>
                      <span className="font-semibold text-white">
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
                      className="w-full accent-white"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-white/75">
                      <input
                        type="checkbox"
                        checked={onlyNewDrop}
                        onChange={(e) => setOnlyNewDrop(e.target.checked)}
                        className="accent-white"
                      />
                      {t("New Arrivals Only", "الجديد فقط")}
                    </label>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-white/55 hover:text-white"
                    >
                      <X className="h-3 w-3" /> {t("Reset", "مسح")}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spacious 3-Column Dark Luxury Gallery */}
        {filteredProducts.length === 0 ? (
          <div className="border border-white/10 py-24 text-center">
            <p className="text-sm text-white/60">
              {t(
                "No pieces match your selection.",
                "لا توجد قطع مطابقة لخيارات البحث."
              )}
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-[2px] bg-white px-7 py-3 text-[11px] font-semibold uppercase tracking-widest text-black"
            >
              {t("Reset Filters", "إعادة ضبط")}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
              {filteredProducts.slice(0, visibleCount).map((product) => (
                <TiltProductCard key={product.id} product={product} tone="dark" />
              ))}
            </div>

            {visibleCount < filteredProducts.length && (
              <div className="mt-14 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="inline-flex items-center gap-2.5 rounded-[2px] border border-white/25 px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:border-white hover:bg-white hover:text-black sm:text-[13px]"
                >
                  Load More Pieces (
                  {Math.min(visibleCount, filteredProducts.length)} /{" "}
                  {filteredProducts.length})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050507] py-24 text-center font-mono text-xs text-white/40">
          LOADING COLLECTION...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
