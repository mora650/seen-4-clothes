"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus, ShoppingBag, X } from "lucide-react";
import { HeroCanvasWrapper } from "@/components/3d/HeroCanvasWrapper";
import { TiltProductCard } from "@/components/3d/TiltProductCard";
import { ShowroomsSection } from "@/components/store/ShowroomsSection";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { INITIAL_LOOKBOOK } from "@/lib/seed-data";
import { formatEGP } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { products, categories, settings } = useStore();
  const { locale, t } = useLanguage();
  const { addItem } = useCart();

  const heroSectionRef = useRef<HTMLElement>(null);
  const [heroScroll, setHeroScroll] = useState(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("all");
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    INITIAL_LOOKBOOK[0].hotspots[0].id
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroSectionRef.current) {
        ScrollTrigger.create({
          trigger: heroSectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => setHeroScroll(self.progress),
        });
      }

      gsap.utils.toArray<HTMLElement>(".gsap-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  const activeProducts = products.filter((p) => p.is_active);
  const featuredProducts = activeProducts
    .filter((p) =>
      activeCategoryTab === "all" ? true : p.category_id === activeCategoryTab
    )
    .slice(0, 6);

  const currentLook = INITIAL_LOOKBOOK[activeSlideIdx];
  const selectedHotspot = currentLook.hotspots.find(
    (h) => h.id === activeHotspotId
  );
  const hotspotProduct = selectedHotspot
    ? activeProducts.find((p) => p.slug === selectedHotspot.product_slug)
    : null;

  const handleQuickAddProduct = (prod: (typeof activeProducts)[number]) => {
    const variant =
      prod.variants.find((v) => v.stock > 0) || prod.variants[0];
    if (!variant) return;
    addItem({
      productId: prod.id,
      variantId: variant.id,
      slug: prod.slug,
      name_en: prod.name_en,
      name_ar: prod.name_ar,
      size: variant.size,
      color_name: variant.color_name,
      color_hex: variant.color_hex,
      unit_price_egp: prod.sale_price_egp ?? prod.price_egp,
      quantity: 1,
      max_stock: variant.stock,
      image_url: prod.images[0] || "",
    });
  };

  return (
    <div className="relative overflow-hidden">
      {/* CHAPTER 1: DEEP OBSIDIAN 3D ATELIER HERO */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-[86vh] flex-col justify-between overflow-hidden bg-[#070708]"
      >
        {/* Live Three.js Mirror-Chrome Sculpture + Chiaroscuro Fashion Backdrop */}
        <div className="absolute inset-0 z-0">
          <HeroCanvasWrapper scrollProgress={heroScroll} />
        </div>

        {/* Center Editorial Composition */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-[#d4d0c8]/70">
              {t("CAIRO ATELIER · AUTUMN / WINTER", "أتليه القاهرة · خريف وشتاء")}
            </p>

            <h1 className="font-display text-6xl font-normal leading-[0.94] tracking-[-0.02em] text-[#f4f1ea] sm:text-7xl lg:text-[5.75rem]">
              {locale === "ar" ? (
                <span className="text-chrome font-bold">
                  {settings.hero_headline_ar}
                </span>
              ) : (
                <>
                  <span className="block">Drip in</span>
                  <span className="block italic text-chrome">Every Fit.</span>
                </>
              )}
            </h1>

            <p className="mt-7 max-w-md text-sm leading-relaxed text-[#f4f1ea]/60 sm:text-[15px]">
              {t(
                "Heavyweight architectural streetwear curated across our 4 Cairo & Giza flagships.",
                "تشكيلة ستريت وير رجالي فاخرة بقطن ثقيل عبر فروعنا الأربعة في القاهرة والجيزة."
              )}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 rounded-[2px] bg-[#f4f1ea] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0b0b0d] transition hover:bg-white"
              >
                <span>{t("Shop Collection", "تسوّق التشكيلة")}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <a
                href="#showrooms"
                className="inline-flex items-center gap-2 rounded-[2px] border border-[#f4f1ea]/25 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f4f1ea] transition hover:border-[#f4f1ea] hover:bg-[#f4f1ea]/5"
              >
                <span>{t("4 Showrooms", "الفروع الأربعة")}</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Subtle Architectural Bottom Showroom Index */}
        <div className="relative z-10 border-t border-white/[0.07]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 font-mono text-[10px] uppercase tracking-[0.24em] text-white/40 sm:px-6 lg:px-8">
            <span>01 HELIOPOLIS</span>
            <span>02 MOHANDESSIN</span>
            <span>03 SHUBRA</span>
            <span>04 SHEIKH ZAYED</span>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: WARM ALABASTER IVORY COLLECTION GALLERY (OFFICIAL LOGO PALETTE) */}
      <section className="gsap-reveal bg-[#f4f1ea] py-24 text-[#0b0b0d] sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 flex flex-col justify-between gap-8 border-b border-black/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-black/45">
                {t("NEW SEASON CURATION", "تشكيلة الموسم الجديد")}
              </p>
              <h2 className="mt-2 font-display text-4xl font-normal tracking-[-0.02em] text-[#0b0b0d] sm:text-5xl">
                {t("Latest", "أحدث")}{" "}
                <span className="italic">{t("Arrivals", "الإصدارات")}</span>
              </h2>
            </div>

            {/* Minimal Underline Category Tabs */}
            <div className="flex flex-wrap gap-6">
              <button
                type="button"
                onClick={() => setActiveCategoryTab("all")}
                className={`border-b pb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                  activeCategoryTab === "all"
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
                    onClick={() => setActiveCategoryTab(cat.id)}
                    className={`border-b pb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                      activeCategoryTab === cat.id
                        ? "border-[#0b0b0d] text-[#0b0b0d]"
                        : "border-transparent text-black/45 hover:text-black"
                    }`}
                  >
                    {locale === "ar" ? cat.name_ar : cat.name_en}
                  </button>
                ))}
            </div>
          </div>

          {/* Spacious 3-Column Editorial Gallery */}
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <TiltProductCard
                key={product.id}
                product={product}
                tone="ivory"
              />
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#0b0b0d] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0b0b0d] transition hover:bg-[#0b0b0d] hover:text-[#f4f1ea]"
            >
              <span>{t("View Full Collection", "عرض كل المنتجات")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CHAPTER 3: DEEP OBSIDIAN EDITORIAL LOOKBOOK */}
      <section
        id="lookbook"
        className="gsap-reveal bg-[#070708] py-24 text-[#f4f1ea] sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/40">
                {t("EDITORIAL ARCHIVE", "إطلالات مختارة")}
              </p>
              <h2 className="mt-2 font-display text-4xl font-normal tracking-[-0.02em] text-[#f4f1ea] sm:text-5xl">
                {t("Shop the", "تسوّق")}{" "}
                <span className="italic text-chrome">Lookbook</span>
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {INITIAL_LOOKBOOK.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setActiveSlideIdx(idx);
                    setActiveHotspotId(slide.hotspots[0]?.id ?? null);
                  }}
                  className={`border-b pb-1 font-mono text-xs tracking-widest transition ${
                    activeSlideIdx === idx
                      ? "border-[#f4f1ea] text-[#f4f1ea]"
                      : "border-transparent text-white/35 hover:text-white/75"
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-[#101014] ring-1 ring-white/[0.08] lg:col-span-7">
              <Image
                src={currentLook.image_url}
                alt={currentLook.title_en}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

              {currentLook.hotspots.map((spot) => {
                const isSelected = activeHotspotId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    aria-label={spot.label_en}
                    className="group absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="absolute -inset-2.5 animate-ping rounded-full bg-white/30" />
                    <span
                      className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        isSelected
                          ? "scale-110 border-white bg-[#f4f1ea] text-[#0b0b0d]"
                          : "border-white/60 bg-black/75 text-white backdrop-blur-md hover:scale-110"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}

              <div className="absolute inset-x-6 bottom-6 z-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">
                  {locale === "ar"
                    ? currentLook.title_ar
                    : currentLook.title_en}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                {hotspotProduct ? (
                  <motion.div
                    key={hotspotProduct.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="rounded-[2px] border border-white/[0.09] bg-[#0e0e11] p-7"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45">
                        {t("FEATURED PIECE", "القطعة المختارة")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveHotspotId(null)}
                        className="text-white/40 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-[2px] bg-black/40">
                      {hotspotProduct.images[0] && (
                        <Image
                          src={hotspotProduct.images[0]}
                          alt={hotspotProduct.name_en}
                          fill
                          sizes="400px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-normal text-[#f4f1ea]">
                      {locale === "ar"
                        ? hotspotProduct.name_ar
                        : hotspotProduct.name_en}
                    </h3>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-white/55">
                      {locale === "ar"
                        ? hotspotProduct.description_ar
                        : hotspotProduct.description_en}
                    </p>

                    <div className="mt-5 flex items-baseline gap-3">
                      <span className="font-mono text-base font-semibold text-[#f4f1ea]">
                        {formatEGP(
                          hotspotProduct.sale_price_egp ??
                            hotspotProduct.price_egp,
                          locale
                        )}
                      </span>
                      {hotspotProduct.sale_price_egp && (
                        <span className="font-mono text-xs text-white/35 line-through">
                          {formatEGP(hotspotProduct.price_egp, locale)}
                        </span>
                      )}
                    </div>

                    <div className="mt-7 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleQuickAddProduct(hotspotProduct)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-[2px] bg-[#f4f1ea] py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0b0b0d] transition hover:bg-white"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {t("Add to Bag", "أضف للحقيبة")}
                      </button>
                      <Link
                        href={`/product/${hotspotProduct.slug}`}
                        className="flex items-center justify-center rounded-[2px] border border-white/20 px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#f4f1ea] transition hover:border-white"
                      >
                        {t("View", "التفاصيل")}
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="rounded-[2px] border border-white/[0.08] bg-[#0e0e11] p-10 text-center text-sm text-white/50">
                    {t(
                      "Tap the pin on the photo to inspect the piece.",
                      "اضغط على النقطة المضيئة لاستعراض القطعة."
                    )}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 4: WARM IVORY ARCHITECTURAL SHOWROOMS DIRECTORY */}
      <ShowroomsSection />
    </div>
  );
}
