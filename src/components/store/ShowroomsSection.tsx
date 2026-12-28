"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { SEEN_BRANCHES } from "@/lib/seed-data";
import { useLanguage } from "@/context/LanguageContext";
import { useStore } from "@/context/StoreContext";

const BRANCH_IMAGES = [
  "/products/Dhaj8s2I9Da.webp",
  "/products/Dhfq4TDir7X.webp",
  "/products/DhVaAkwpfY7.webp",
  "/products/DhS4ZlLFcVE.webp",
];

export function ShowroomsSection() {
  const { locale, t } = useLanguage();
  const { settings } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);

  const branch = SEEN_BRANCHES[activeIdx];

  return (
    <section className="gsap-reveal relative border-y border-white/[0.08] bg-[#07070b] py-24 overflow-hidden">
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-white/45">
              {t("PHYSICAL FLAGSHIPS // CAIRO & GIZA", "فروعنا على أرض الواقع // القاهرة والجيزة")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              {t("Experience", "زور فروع")}{" "}
              <span className="font-didone italic font-semibold text-chrome">
                SEEN 4 clothes
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-white/55">
            {t(
              "Try on heavyweight fabrics in person at any of our 4 Cairo & Giza showrooms, or order online for express doorstep delivery.",
              "جرّب الخامات الثقيلة بنفسك في أي فرع من فروعنا الأربعة بالقاهرة والجيزة، أو اطلب أونلاين بتوصيل سريع لحد باب البيت."
            )}
          </p>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Interactive Branch Selector List */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {SEEN_BRANCHES.map((b, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`group flex items-start gap-4 rounded-2xl border p-4 text-start transition-all duration-300 ${
                    active
                      ? "border-white/35 bg-white/[0.07] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
                      : "border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                      active
                        ? "bg-white text-black"
                        : "border border-white/15 text-white/50 group-hover:text-white"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white">
                      {locale === "ar" ? b.name_ar : b.name_en}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/55">
                      {locale === "ar" ? b.address_ar : b.address_en}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Showroom Spotlight Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-[#0d0d13] p-6 sm:p-8"
              >
                <Image
                  src={BRANCH_IMAGES[activeIdx] || BRANCH_IMAGES[0]}
                  alt={branch.name_en}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover opacity-35 transition-transform duration-700"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/75 to-black/30" />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {t("OPEN DAILY", "مفتوح يومياً")} · 12:00 PM – 12:00 AM
                  </span>
                  <span className="font-mono text-[11px] text-white/60">
                    BRANCH 0{activeIdx + 1} / 04
                  </span>
                </div>

                <div className="relative z-10 mt-12">
                  <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/65">
                    <MapPin className="h-3.5 w-3.5" />
                    SEEN 4 CLOTHES SHOWROOM
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {locale === "ar" ? branch.name_ar : branch.name_en}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
                    {locale === "ar" ? branch.address_ar : branch.address_en}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={branch.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white/90"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      {t("Get Directions", "الاتجاهات على الخريطة")}
                    </a>
                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/50 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-md transition hover:border-white hover:bg-white/10"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {t("WhatsApp", "واتساب")}
                    </a>
                    <a
                      href="tel:01113620712"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-3 font-mono text-xs text-white/80 backdrop-blur-md hover:border-white/40 hover:text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      01113620712
                    </a>
                  </div>

                  <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] text-white/45">
                    <Clock className="h-3 w-3" />
                    {t(
                      "Express Cairo & Giza Delivery Available Directly From Showroom Stock",
                      "متاح التوصيل السريع داخل القاهرة والجيزة مباشرة من مخزون الفروع"
                    )}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
