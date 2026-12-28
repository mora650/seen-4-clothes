"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Instagram,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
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
  const [heroSpotlightIdx, setHeroSpotlightIdx] = useState(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("all");
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    INITIAL_LOOKBOOK[0].hotspots[0].id
  );

  const activeProducts = products.filter((p) => p.is_active);
  const spotlightPieces = activeProducts.slice(0, 4);
  const currentHeroPiece =
    spotlightPieces[heroSpotlightIdx % Math.max(1, spotlightPieces.length)];

  // Auto-cycle hero runway spotlight card
  useEffect(() => {
    if (spotlightPieces.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSpotlightIdx((prev) => (prev + 1) % spotlightPieces.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [spotlightPieces.length]);

  // GSAP ScrollTrigger choreography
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
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  const featuredProducts = activeProducts
    .filter((p) =>
      activeCategoryTab === "all"
        ? p.is_featured || p.is_new_drop
        : p.category_id === activeCategoryTab
    )
    .slice(0, 8);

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
      {/* 1. AWWWARDS EDITORIAL 3D RUNWAY HERO */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-[90vh] items-center overflow-hidden border-b border-white/[0.08] bg-[#050506]"
      >
        {/* Ambient Studio Aurora & Architectural Hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/3 h-[540px] w-[540px] rounded-full bg-white/[0.045] blur-[150px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "25% 100%",
          }}
        />

        {/* 3D Liquid-Chrome SEEN ✓✓ Canvas Layer */}
        <div className="absolute inset-0 z-0">
          <HeroCanvasWrapper scrollProgress={heroScroll} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050506] via-[#050506]/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#050506] to-transparent" />
        </div>

        {/* Architectural Corner Metadata */}
        <div className="pointer-events-none absolute inset-x-6 top-6 z-10 hidden items-center justify-between font-mono text-[10px] uppercase tracking-[0.26em] text-white/35 lg:flex">
          <span>30.0444° N, 31.2357° E // CAIRO FLAGSHIP</span>
          <span>SEEN 4 CLOTHES // FW26 ARCHIVE</span>
        </div>

        {/* Hero Split Grid */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white/90">
                {settings.hero_badge}
              </span>
            </div>

            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.94] tracking-tight text-white sm:text-7xl lg:text-[5.25rem]">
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

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
              {locale === "ar"
                ? settings.hero_subheadline_ar
                : settings.hero_subheadline_en}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/shop">
                <MagneticButton variant="primary">
                  <span>
                    {locale === "ar"
                      ? settings.hero_cta_ar
                      : settings.hero_cta_en}
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </Link>

              <a href="#lookbook">
                <MagneticButton variant="outline">
                  <span>{t("Explore Lookbook", "تصفح اللوك بوك")}</span>
                </MagneticButton>
              </a>
            </div>

            {/* Brand Trust Bar */}
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-white/10 pt-6">
              <div>
                <p className="font-mono text-xl font-bold text-white">70.3K+</p>
                <p className="text-[11px] text-white/45">
                  {t("Instagram Family", "متابع على إنستغرام")}
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-white">4 STORES</p>
                <p className="text-[11px] text-white/45">
                  {t("Cairo & Giza", "فروع القاهرة والجيزة")}
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-white">COD / IPA</p>
                <p className="text-[11px] text-white/45">
                  {t("Express Delivery", "شحن سريع ودفع آمن")}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right: Floating Runway Drop Card layered over 3D Space */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            {currentHeroPiece && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentHeroPiece.id}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.96 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="chrome-border-glow glass-panel relative w-full max-w-[330px] overflow-hidden rounded-[2rem] p-3.5"
                >
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {t("LIVE IN 4 BRANCHES", "متاح في 4 فروع")}
                    </span>
                    <span className="font-mono text-[10px] text-white/45">
                      0{(heroSpotlightIdx % spotlightPieces.length) + 1} / 0
                      {spotlightPieces.length}
                    </span>
                  </div>

                  <Link
                    href={`/product/${currentHeroPiece.slug}`}
                    className="relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#121218]"
                  >
                    {currentHeroPiece.images[0] && (
                      <Image
                        src={currentHeroPiece.images[0]}
                        alt={currentHeroPiece.name_en}
                        fill
                        priority
                        sizes="330px"
                        className="object-cover transition-transform duration-700 hover:scale-105"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-widest text-white/65">
                          {currentHeroPiece.sku}
                        </p>
                        <p className="line-clamp-1 text-xs font-bold text-white">
                          {locale === "ar"
                            ? currentHeroPiece.name_ar
                            : currentHeroPiece.name_en}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-black text-black">
                        {formatEGP(
                          currentHeroPiece.sale_price_egp ??
                            currentHeroPiece.price_egp,
                          locale
                        )}
                      </span>
                    </div>
                  </Link>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickAddProduct(currentHeroPiece)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-[11px] font-black uppercase tracking-widest text-black transition hover:bg-white/90"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {t("Quick Add", "أضف للسلة")}
                    </button>
                    <div className="flex gap-1">
                      {spotlightPieces.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          aria-label={`Spotlight ${idx + 1}`}
                          onClick={() => setHeroSpotlightIdx(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === heroSpotlightIdx % spotlightPieces.length
                              ? "w-5 bg-white"
                              : "w-2 bg-white/25 hover:bg-white/50"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Scroll Cue */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 -translate-x-1/2">
          <div className="flex flex-col items-center gap-1.5 text-white/40">
            <span className="font-mono text-[9px] uppercase tracking-[0.28em]">
              {t("SCROLL", "تصفح")}
            </span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </div>
        </div>
      </section>

      {/* 2. KINETIC DUAL BRAND MARQUEE */}
      <section className="overflow-hidden border-b border-white/[0.08] bg-[#08080d] py-4">
        <div className="flex w-max animate-marquee-left items-center gap-8 whitespace-nowrap">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span
              key={idx}
              className="flex items-center gap-8 font-display text-sm font-extrabold uppercase tracking-[0.26em] text-white/80"
            >
              <span>SEEN 4 CLOTHES</span>
              <Sparkles className="h-3.5 w-3.5 text-white/40" />
              <span className="font-didone italic text-white">DRIP IN EVERY FIT</span>
              <Sparkles className="h-3.5 w-3.5 text-white/40" />
              <span>HELIOPOLIS · MOHANDESSIN · SHUBRA · SHEIKH ZAYED</span>
              <Sparkles className="h-3.5 w-3.5 text-white/40" />
            </span>
          ))}
        </div>
      </section>

      {/* 3. LUXURY BRAND MANIFESTO BENTO STRIP */}
      <section className="gsap-reveal mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.24em] text-white/45">
                01 // COMMUNITY
              </span>
              <ShieldCheck className="h-4 w-4 text-white/70" />
            </div>
            <h3 className="font-display text-lg font-bold uppercase text-white">
              {t("70.3K+ Verified Streetwear Heads", "أكثر من 70.3 ألف متابع")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/55">
              {t(
                "One of Cairo's most trusted men's streetwear destinations for heavyweight hoodies, tracksuits, and stacked denim.",
                "واحد من أكبر وأشهر براندات الستريت وير الرجالي في القاهرة والجيزة لأقوى الهوديز والأطقم والجينز."
              )}
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.24em] text-white/45">
                02 // 4 SHOWROOMS
              </span>
              <MapPin className="h-4 w-4 text-white/70" />
            </div>
            <h3 className="font-display text-lg font-bold uppercase text-white">
              {t("4 Cairo & Giza Flagships", "4 فروع في القاهرة والجيزة")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/55">
              {t(
                "Visit us daily in Heliopolis (Safir), Mohandessin (Ahmed Orabi), Shubra (El-Maqsy), and Sheikh Zayed (Al-Moez Mall).",
                "شرفنا يومياً في مصر الجديدة (ميدان سفير)، المهندسين (أحمد عرابي)، شبرا (المقسي)، والشيخ زايد (مول المعز)."
              )}
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.24em] text-white/45">
                03 // EXPRESS DELIVERY
              </span>
              <Truck className="h-4 w-4 text-white/70" />
            </div>
            <h3 className="font-display text-lg font-bold uppercase text-white">
              {t("COD, InstaPay & Vodafone Cash", "كاش وإنستاباي وفودافون كاش")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/55">
              {t(
                "Order online in 30 seconds with live order tracking, WhatsApp confirmation, and fast doorstep shipping.",
                "اطلب أونلاين في 30 ثانية مع تتبع مباشر للطلب وتأكيد فوري عبر واتساب وتوصيل سريع."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 4. FEATURED DROP SHOWCASE (3D TILT CARDS) */}
      <section className="gsap-reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
              {t("CURATED SHOWROOM STOCK", "أحدث قطع الفروع")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              {t("Featured", "تشكيلة")}{" "}
              <span className="font-didone italic font-semibold text-chrome">
                {t("Drops", "الموسم")}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategoryTab("all")}
              className={`rounded-full px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition ${
                activeCategoryTab === "all"
                  ? "bg-white text-black"
                  : "border border-white/10 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white"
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
                  className={`rounded-full px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition ${
                    activeCategoryTab === cat.id
                      ? "bg-white text-black"
                      : "border border-white/10 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white"
                  }`}
                >
                  {locale === "ar" ? cat.name_ar : cat.name_en}
                </button>
              ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <TiltProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/shop">
            <MagneticButton variant="outline">
              <span>{t("View Full Collection", "عرض كل المنتجات")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
          </Link>
        </div>
      </section>

      {/* 5. INTERACTIVE 5-CATEGORY EDITORIAL SHOWCASE */}
      <section className="gsap-reveal border-y border-white/[0.08] bg-[#08080c] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
                {t("SILHOUETTES", "التصنيفات")}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
                {t("Shop by Category", "تسوّق حسب القسم")}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories
              .filter((c) => c.is_active)
              .map((cat, index) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111116] p-5 transition-all duration-500 hover:border-white/35"
                >
                  {cat.image_url && (
                    <Image
                      src={cat.image_url}
                      alt={locale === "ar" ? cat.name_ar : cat.name_en}
                      fill
                      sizes="(max-width: 768px) 100vw, 20vw"
                      className="object-cover opacity-75 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-95"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                  <div className="relative z-10">
                    <span className="font-mono text-[10px] tracking-widest text-white/55">
                      0{index + 1}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-extrabold uppercase tracking-wide text-white">
                      {locale === "ar" ? cat.name_ar : cat.name_en}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-white/60">
                      {locale === "ar" ? cat.description_ar : cat.description_en}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE EDITORIAL LOOKBOOK ("SHOP THE LOOK" HOTSPOTS) */}
      <section
        id="lookbook"
        className="gsap-reveal mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
              {t("INTERACTIVE STYLING", "تنسيق تفاعلي")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              {t("Shop the", "تسوّق")}{" "}
              <span className="font-didone italic font-semibold text-chrome">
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
                className={`rounded-full px-4 py-2 font-mono text-xs font-bold transition ${
                  activeSlideIdx === idx
                    ? "bg-white text-black"
                    : "border border-white/15 bg-white/[0.03] text-white/65 hover:text-white"
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d12] lg:col-span-7">
            <Image
              src={currentLook.image_url}
              alt={currentLook.title_en}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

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
                        ? "scale-110 border-white bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.65)]"
                        : "border-white/60 bg-black/70 text-white backdrop-blur-md hover:scale-110"
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
              );
            })}

            <div className="absolute inset-x-6 bottom-6 z-10">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/75">
                {locale === "ar" ? currentLook.title_ar : currentLook.title_en}
              </p>
              <p className="mt-1 text-sm text-white/85">
                {locale === "ar"
                  ? currentLook.subtitle_ar
                  : currentLook.subtitle_en}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {hotspotProduct ? (
                <motion.div
                  key={hotspotProduct.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="glass-card rounded-3xl p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/75">
                      {t("TAGGED IN THIS LOOK", "القطعة المختارة")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveHotspotId(null)}
                      className="text-white/45 hover:text-white"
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

                  <h3 className="font-display text-2xl font-bold text-white">
                    {locale === "ar"
                      ? hotspotProduct.name_ar
                      : hotspotProduct.name_en}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/60">
                    {locale === "ar"
                      ? hotspotProduct.description_ar
                      : hotspotProduct.description_en}
                  </p>

                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="font-mono text-xl font-bold text-white">
                      {formatEGP(
                        hotspotProduct.sale_price_egp ??
                          hotspotProduct.price_egp,
                        locale
                      )}
                    </span>
                    {hotspotProduct.sale_price_egp && (
                      <span className="font-mono text-sm text-white/40 line-through">
                        {formatEGP(hotspotProduct.price_egp, locale)}
                      </span>
                    )}
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleQuickAddProduct(hotspotProduct)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white/90"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      {t("Quick Add", "أضف للحقيبة")}
                    </button>
                    <Link
                      href={`/product/${hotspotProduct.slug}`}
                      className="flex items-center justify-center rounded-full border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:border-white/40"
                    >
                      {t("View", "التفاصيل")}
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <div className="glass-card rounded-3xl p-8 text-center text-sm text-white/60">
                  {t(
                    "Tap any pulsing pin on the outfit to inspect & shop the piece.",
                    "اضغط على أي نقطة مضيئة على الصورة لاستعراض وشراء القطعة."
                  )}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE 4 CAIRO & GIZA SHOWROOMS FLAGSHIP SECTION */}
      <ShowroomsSection />

      {/* 8. INSTAGRAM @SEENFOR.EG VISUAL GRID */}
      <section className="gsap-reveal bg-[#050507] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/45">
                {t("COMMUNITY // 70.3K FOLLOWERS", "مجتمع البراند // 70.3 ألف متابع")}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
                @{settings.instagram_handle}
              </h2>
            </div>
            <a
              href={`https://www.instagram.com/${settings.instagram_handle}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-black"
            >
              <Instagram className="h-4 w-4" />
              {t("Follow on Instagram", "تابعنا على إنستغرام")}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {activeProducts.slice(0, 6).map((prod) => (
              <a
                key={prod.id}
                href={`https://www.instagram.com/${settings.instagram_handle}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111116]"
              >
                {prod.images[0] && (
                  <Image
                    src={prod.images[0]}
                    alt={prod.name_en}
                    fill
                    sizes="(max-width: 768px) 50vw, 17vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Instagram className="h-6 w-6 text-white" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
