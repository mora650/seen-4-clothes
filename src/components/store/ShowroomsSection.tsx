"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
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
    <section
      id="showrooms"
      className="gsap-reveal border-t border-white/[0.06] bg-[#050506] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
            {t("CAIRO & GIZA", "القاهرة والجيزة")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
            {t("Our", "فروعنا")}{" "}
            <span className="font-didone font-semibold italic text-chrome">
              {t("Showrooms", "الأربعة")}
            </span>
          </h2>
        </div>

        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Clean Branch List */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {SEEN_BRANCHES.map((b, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex items-start gap-4 rounded-2xl border p-5 text-start transition-all duration-300 ${
                    active
                      ? "border-white/25 bg-white/[0.06]"
                      : "border-white/[0.06] bg-transparent hover:border-white/15 hover:bg-white/[0.02]"
                  }`}
                >
                  <span
                    className={`mt-0.5 font-mono text-xs ${
                      active ? "font-bold text-white" : "text-white/35"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">
                      {locale === "ar" ? b.name_ar : b.name_en}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/50">
                      {locale === "ar" ? b.address_ar : b.address_en}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Showroom Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="relative flex h-full min-h-[360px] flex-col justify-end overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0c0c11] p-7 sm:p-10"
              >
                <Image
                  src={BRANCH_IMAGES[activeIdx] || BRANCH_IMAGES[0]}
                  alt={branch.name_en}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover opacity-30"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/70 to-transparent" />

                <div className="relative z-10">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-white/55">
                    <MapPin className="h-3.5 w-3.5" />
                    {t("OPEN DAILY 12 PM – 12 AM", "يومياً 12 ظهراً – 12 منتصف الليل")}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                    {locale === "ar" ? branch.name_ar : branch.name_en}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/70">
                    {locale === "ar" ? branch.address_ar : branch.address_en}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={branch.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold uppercase tracking-widest text-black transition hover:bg-white/90"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      {t("Directions", "الاتجاهات")}
                    </a>
                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-xs font-medium uppercase tracking-widest text-white transition hover:border-white hover:bg-white/10"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {t("WhatsApp", "واتساب")}
                    </a>
                    <a
                      href="tel:01113620712"
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-3 font-mono text-xs text-white/75 transition hover:border-white/30 hover:text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      01113620712
                    </a>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
