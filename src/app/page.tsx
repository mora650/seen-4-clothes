"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { HeroCanvasWrapper } from "@/components/3d/HeroCanvasWrapper";
import { TiltProductCard } from "@/components/3d/TiltProductCard";
import { ShowroomsSection } from "@/components/store/ShowroomsSection";
import { useStore } from "@/context/StoreContext";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { products, categories } = useStore();

  const heroSectionRef = useRef<HTMLElement>(null);
  const [heroScroll, setHeroScroll] = useState(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("all");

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
    .slice(0, 9);

  return (
    <div className="relative overflow-hidden bg-[#050507] text-white">
      {/* CHAPTER 1: DEEP OBSIDIAN 3D ATELIER HERO */}
      <section
        ref={heroSectionRef}
        className="relative flex flex-col justify-between overflow-hidden bg-[#050507] lg:min-h-[86vh]"
      >
        <div className="relative z-0 h-[230px] w-full sm:h-[290px] md:h-[340px] lg:absolute lg:inset-0 lg:h-full">
          <HeroCanvasWrapper scrollProgress={heroScroll} />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-10 pt-2 sm:px-6 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl"
          >
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-6xl lg:text-[4.85rem]">
              <span className="sr-only">
                SEEN 4 Clothes (SEEN-4 / @seenfor.eg) Official Website —{" "}
              </span>
              <span className="block">Drip in</span>
              <span className="block italic text-chrome">Every Fit.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70 sm:mt-6 sm:text-lg">
              Heavyweight architectural streetwear curated across our 4 Cairo &amp; Giza flagships.
            </p>

            <div className="mt-7 grid w-full grid-cols-2 gap-3 sm:mt-10 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-white px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-black transition hover:bg-white/90 sm:gap-2.5 sm:px-8 sm:py-4 sm:text-[13px] sm:tracking-[0.18em]"
              >
                <span>Shop Collection</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </Link>

              <a
                href="#showrooms"
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-white/25 px-4 py-3.5 text-[11px] font-medium uppercase tracking-[0.15em] text-white transition hover:border-white hover:bg-white/[0.05] sm:px-8 sm:py-4 sm:text-[13px] sm:tracking-[0.18em]"
              >
                <span>4 Showrooms</span>
              </a>
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 border-t border-white/[0.07]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-2 px-4 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-5 sm:text-xs sm:tracking-[0.2em] lg:px-8">
            <span>01 HELIOPOLIS</span>
            <span>02 MOHANDESSIN</span>
            <span>03 SHUBRA</span>
            <span>04 SHEIKH ZAYED</span>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: MIDNIGHT GRAPHITE COLLECTION GALLERY */}
      <section className="gsap-reveal border-t border-white/[0.06] bg-[#08080c] py-16 text-white sm:py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-6 sm:mb-14 sm:gap-8 sm:pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/50">
                NEW SEASON CURATION
              </p>
              <h2 className="mt-2 font-display text-3xl font-normal leading-[1.12] tracking-[-0.02em] text-white sm:text-5xl">
                Latest <span className="italic text-chrome">Arrivals</span>
              </h2>
            </div>

            {/* Horizontal Swipeable Category Tabs on Mobile */}
            <div className="no-scrollbar -mx-4 flex items-center gap-5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-6 sm:overflow-visible sm:px-0">
              <button
                type="button"
                onClick={() => setActiveCategoryTab("all")}
                className={`shrink-0 whitespace-nowrap border-b-2 pb-2 text-xs font-medium uppercase tracking-[0.14em] transition sm:text-sm ${
                  activeCategoryTab === "all"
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
                    onClick={() => setActiveCategoryTab(cat.id)}
                    className={`shrink-0 whitespace-nowrap border-b-2 pb-2 text-xs font-medium uppercase tracking-[0.14em] transition sm:text-sm ${
                      activeCategoryTab === cat.id
                        ? "border-white text-white"
                        : "border-transparent text-white/55 hover:text-white"
                    }`}
                  >
                    {cat.name_en}
                  </button>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
            {featuredProducts.map((product) => (
              <TiltProductCard key={product.id} product={product} tone="dark" />
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 rounded-[2px] border border-white/25 px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:border-white hover:bg-white hover:text-black sm:text-[13px]"
            >
              <span>View Full Collection ({activeProducts.length} Pieces)</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CHAPTER 3: ARCHITECTURAL SHOWROOMS DIRECTORY */}
      <ShowroomsSection />
    </div>
  );
}
