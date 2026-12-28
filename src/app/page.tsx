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
import { MagneticButton } from "@/components/motion/MagneticButton";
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
      {/* 1. PURE, UNCLUTTERED 3D SCULPTURAL HERO */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-[82vh] items-center overflow-hidden border-b border-white/[0.06] bg-[#050506]"
      >
        {/* Soft Ambient Studio Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-1/4 h-[460px] w-[460px] rounded-full bg-white/[0.035] blur-[140px]"
        />

        {/* Unobstructed 3D Liquid-Chrome SEEN ✓✓ Stage */}
        <div className="absolute inset-0 z-0">
          <HeroCanvasWrapper scrollProgress={heroScroll} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050506] via-[#050506]/65 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050506] to-transparent" />
        </div>

        {/* Clean Editorial Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.28em] text-white/45">
              {t("CAIRO & GIZA · 4 SHOWROOMS", "القاهرة والجيزة · 4 فروع")}
            </p>

            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-[5.2rem]">
              {locale === "ar" ? (
                <span className="text-chrome">{settings.hero_headline_ar}</span>
              ) : (
                <>
                  <span className="block text-white">DRIP IN</span>
                  <span className="font-didone block font-bold italic tracking-normal text-chrome">
                    Every Fit.
                  </span>
                </>
              )}
            </h1>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/55 sm:text-[15px]">
              {t(
                "Curated heavyweight streetwear across Heliopolis, Mohandessin, Shubra & Sheikh Zayed.",
                "أحدث تشكيلات الستريت وير الرجالي الثقيلة في مصر الجديدة والمهندسين وشبرا والشيخ زايد."
              )}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/shop">
                <MagneticButton variant="primary">
                  <span>{t("Shop Collection", "تسوّق التشكيلة")}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </Link>

              <a href="#showrooms">
                <MagneticButton variant="outline">
                  <span>{t("Our 4 Showrooms", "فروعنا الأربعة")}</span>
                </MagneticButton>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. CURATED COLLECTION (SPACIOUS 3-COLUMN GALLERY) */}
      <section className="gsap-reveal mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
              {t("NEW SEASON", "الموسم الجديد")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              {t("Latest", "أحدث")}{" "}
              <span className="font-didone font-semibold italic text-chrome">
                {t("Arrivals", "الإصدارات")}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategoryTab("all")}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                activeCategoryTab === "all"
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
                  onClick={() => setActiveCategoryTab(cat.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    activeCategoryTab === cat.id
                      ? "bg-white text-black"
                      : "text-white/55 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {locale === "ar" ? cat.name_ar : cat.name_en}
                </button>
              ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <TiltProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/shop">
            <MagneticButton variant="outline">
              <span>{t("View All Pieces", "عرض كل المنتجات")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
          </Link>
        </div>
      </section>

      {/* 3. INTERACTIVE EDITORIAL LOOKBOOK */}
      <section
        id="lookbook"
        className="gsap-reveal border-t border-white/[0.06] bg-[#07070a] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
                {t("EDITORIAL", "إطلالات مختارة")}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
                {t("Shop the", "تسوّق")}{" "}
                <span className="font-didone font-semibold italic text-chrome">
                  Lookbook
                </span>
              </h2>
            </div>

            <div className="flex gap-2">
              {INITIAL_LOOKBOOK.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setActiveSlideIdx(idx);
                    setActiveHotspotId(slide.hotspots[0]?.id ?? null);
                  }}
                  className={`rounded-full px-4 py-2 font-mono text-xs transition ${
                    activeSlideIdx === idx
                      ? "bg-white font-bold text-black"
                      : "text-white/55 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#0d0d12] ring-1 ring-white/[0.08] lg:col-span-7">
              <Image
                src={currentLook.image_url}
                alt={currentLook.title_en}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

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
                          ? "scale-110 border-white bg-white text-black"
                          : "border-white/60 bg-black/70 text-white backdrop-blur-md hover:scale-110"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}

              <div className="absolute inset-x-6 bottom-6 z-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/65">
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
                    className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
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

                    <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-2xl bg-black/40">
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

                    <h3 className="font-display text-xl font-bold text-white">
                      {locale === "ar"
                        ? hotspotProduct.name_ar
                        : hotspotProduct.name_en}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
                      {locale === "ar"
                        ? hotspotProduct.description_ar
                        : hotspotProduct.description_en}
                    </p>

                    <div className="mt-4 flex items-baseline gap-2.5">
                      <span className="font-mono text-lg font-bold text-white">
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

                    <div className="mt-6 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleQuickAddProduct(hotspotProduct)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-bold uppercase tracking-widest text-black transition hover:bg-white/90"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {t("Add to Bag", "أضف للحقيبة")}
                      </button>
                      <Link
                        href={`/product/${hotspotProduct.slug}`}
                        className="flex items-center justify-center rounded-full border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-widest text-white/80 transition hover:border-white/40 hover:text-white"
                      >
                        {t("View", "التفاصيل")}
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-10 text-center text-sm text-white/50">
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

      {/* 4. OUR 4 CAIRO & GIZA SHOWROOMS */}
      <ShowroomsSection />
    </div>
  );
}
