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
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Minimal Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
            SEEN 4 CLOTHES
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
            {t("Collection", "التشكيلة")}
          </h1>
        </div>
        <p className="font-mono text-xs text-white/45">
          {filteredProducts.length} {t("Pieces", "قطعة")}
        </p>
      </div>

      {/* Sleek Single-Row Toolbar */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategorySlug("all")}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              selectedCategorySlug === "all"
                ? "bg-white text-black"
                : "text-white/55 hover:bg-white/[0.05] hover:text-white"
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
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  selectedCategorySlug === cat.slug
                    ? "bg-white text-black"
                    : "text-white/55 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {locale === "ar" ? cat.name_ar : cat.name_en}
              </button>
            ))}
        </div>

        {/* Search, Sort & Collapsible Filters Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Search...", "بحث...")}
              className="w-full rounded-full border border-white/10 bg-white/[0.03] py-2 pe-3.5 ps-9 text-xs text-white placeholder:text-white/35 focus:border-white/30 focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "newest" | "price-asc" | "price-desc"
              )
            }
            className="rounded-full border border-white/10 bg-[#0b0b10] px-4 py-2 text-xs text-white/80 focus:border-white/30 focus:outline-none"
          >
            <option value="newest">{t("Newest", "الأحدث")}</option>
            <option value="price-asc">{t("Price: Low–High", "السعر: الأقل")}</option>
            <option value="price-desc">{t("Price: High–Low", "السعر: الأعلى")}</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
              filtersOpen || activeFilterCount > 0
                ? "border-white bg-white text-black"
                : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/30"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t("Filters", "فلاتر")}</span>
            {activeFilterCount > 0 && (
              <span className="font-mono text-[10px]">({activeFilterCount})</span>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Filter Drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mb-10 grid gap-6 rounded-2xl border border-white/[0.08] bg-[#0a0a0f] p-6 sm:grid-cols-3">
              {/* Size */}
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
                      className={`h-8 w-10 rounded-lg font-mono text-xs transition ${
                        selectedSize === sz
                          ? "bg-white font-bold text-black"
                          : "border border-white/10 text-white/65 hover:text-white"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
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
                          : "border-white/25 hover:border-white/60"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Price & Reset */}
              <div className="flex flex-col justify-between gap-3">
                <div>
                  <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-widest text-white/45">
                    <span>{t("Max Price", "أقصى سعر")}</span>
                    <span className="text-white">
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

      {/* Spacious 3-Column Editorial Gallery Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.06] py-24 text-center">
          <p className="text-sm text-white/60">
            {t(
              "No pieces match your selection.",
              "لا توجد قطع مطابقة لخيارات البحث."
            )}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-5 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-black"
          >
            {t("Reset Filters", "إعادة ضبط")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="mx-auto max-w-7xl px-4 py-24 text-center font-mono text-xs text-white/40">
          LOADING COLLECTION...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
