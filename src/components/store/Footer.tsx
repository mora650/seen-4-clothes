"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/store/BrandLogo";
import { SEEN_BRANCHES } from "@/lib/seed-data";

export function Footer() {
  const pathname = usePathname();
  const { locale, t } = useLanguage();
  const { settings } = useStore();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="no-print border-t border-white/[0.08] bg-[#040405] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 4 Real Cairo & Giza Showroom Branches Banner */}
        <div className="mb-14 rounded-3xl border border-white/[0.08] bg-[#09090d] p-6 sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45">
                {t("VISIT OUR SHOWROOMS", "زور فروعنا في القاهرة والجيزة")}
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-white">
                {t("4 Branches Across Cairo & Giza", "4 فروع لـ SEEN 4 clothes")}
              </h3>
            </div>
            <a
              href="https://maps.app.goo.gl/d7nreD3cKnT83zgd8?g_st=aw"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-white hover:text-black"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t("Open on Google Maps", "فتح الموقع على خرائط جوجل")}
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEEN_BRANCHES.map((branch) => (
              <a
                key={branch.id}
                href={branch.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/25 hover:bg-white/[0.05]"
              >
                <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-white/70" />
                  {locale === "ar" ? branch.name_ar : branch.name_en}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-white/55">
                  {locale === "ar" ? branch.address_ar : branch.address_en}
                </p>
              </a>
            ))}
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex flex-col items-start gap-2">
              <BrandLogo size="lg" />
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                SEEN 4 CLOTHES // @{settings.instagram_handle} // 70.3K COMMUNITY
              </p>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
              {t(
                "DRIP IN EVERY FIT. Curated luxury men's streetwear across Heliopolis, Mohandessin, Shubra & Sheikh Zayed with express Cairo & Giza delivery.",
                "أحدث تشكيلات الستريت وير الرجالي الفاخرة في مصر الجديدة والمهندسين وشبرا والشيخ زايد مع توصيل سريع داخل القاهرة والجيزة."
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`https://www.instagram.com/${settings.instagram_handle}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.1]"
              >
                <Instagram className="h-3.5 w-3.5" />@{settings.instagram_handle}
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.1]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t("WhatsApp 01113620712", "واتساب 01113620712")}
              </a>
              <a
                href="tel:01113620712"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.1]"
              >
                <Phone className="h-3.5 w-3.5" />
                01113620712
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white">
              {t("Navigation", "الأقسام")}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/55">
              <li>
                <Link href="/shop" className="hover:text-white">
                  {t("All Collection", "كل المنتجات")}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=sets" className="hover:text-white">
                  {t("Tracksuit Sets", "أطقم تراك سوت")}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=hoodies" className="hover:text-white">
                  {t("Heavyweight Hoodies", "هوديز ثقيلة")}
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white">
                  {t("Track Your Order", "تتبع طلبك")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white">
              {t("Delivery & Payment", "التوصيل والدفع")}
            </h4>
            <ul className="space-y-2.5 text-xs text-white/55">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-white/70" />
                {t("Express Cairo & Giza Delivery", "التوصيل داخل القاهرة والجيزة")}
              </li>
              <li>• {t("Cash on Delivery (COD)", "الدفع عند الاستلام")}</li>
              <li>• {t("InstaPay & Vodafone Cash", "إنستاباي وفودافون كاش")}</li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/45 hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t("Admin Portal", "بوابة الإدارة")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-white/40 sm:flex-row">
          <p>
            © {new Date().getFullYear()} SEEN 4 Clothes (@{settings.instagram_handle}).{" "}
            {t("All rights reserved.", "جميع الحقوق محفوظة.")}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-widest">
            CAIRO & GIZA, EGYPT // 01113620712
          </p>
        </div>
      </div>
    </footer>
  );
}
