"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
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
      className="gsap-reveal border-t border-white/[0.06] bg-[#050507] py-16 text-white sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 border-b border-white/[0.08] pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/50">
            CAIRO &amp; GIZA FLAGSHIPS
          </p>
          <h2 className="mt-2 font-display text-4xl font-normal leading-[1.12] tracking-[-0.02em] text-white sm:text-5xl">
            Visit Our <span className="italic text-chrome">Showrooms</span>
          </h2>
        </div>

        <div className="grid items-stretch gap-12 lg:grid-cols-12">
          {/* Architectural Hairline Branch Directory */}
          <div className="flex flex-col justify-between divide-y divide-white/[0.08] border-b border-white/[0.08] lg:col-span-5">
            {SEEN_BRANCHES.map((b, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`group flex items-start gap-5 py-6 text-start transition-opacity ${
                    active ? "opacity-100" : "opacity-50 hover:opacity-85"
                  }`}
                >
                  <span className="mt-1 font-mono text-sm font-semibold text-white">
                    0{idx + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-display text-xl font-normal text-white sm:text-2xl">
                      {b.name_en}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                      {b.address_en}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sharp Editorial Showroom Feature Frame */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden rounded-[2px] bg-[#0b0b10] p-6 text-white ring-1 ring-white/[0.09] sm:min-h-[420px] sm:p-10"
              >
                <Image
                  src={BRANCH_IMAGES[activeIdx] || BRANCH_IMAGES[0]}
                  alt={branch.name_en}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover opacity-40"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/65 to-transparent" />

                <div className="relative z-10">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/70">
                    OPEN DAILY · 12:00 PM – 12:00 AM
                  </p>
                  <h3 className="mt-2 font-display text-3xl font-normal text-white sm:text-4xl">
                    {branch.name_en}
                  </h3>
                  <p className="mt-3 max-w-lg text-base leading-relaxed text-white/75">
                    {branch.address_en}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <a
                      href={branch.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-[2px] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-white/90 sm:text-[13px]"
                    >
                      <span>Directions</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-[2px] border border-white/25 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition hover:border-white sm:text-[13px]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                    <a
                      href="tel:01113620712"
                      className="inline-flex items-center gap-2 rounded-[2px] border border-white/15 px-5 py-3.5 font-mono text-xs text-white/80 transition hover:border-white/40 hover:text-white sm:text-[13px]"
                    >
                      <Phone className="h-4 w-4" />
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
