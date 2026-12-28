"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, MessageCircle, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/store/BrandLogo";

export function Footer() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { settings } = useStore();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="no-print border-t border-white/[0.06] bg-[#040405] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          {/* Brand Column */}
          <div>
            <BrandLogo size="md" />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/45">
              {t(
                "Modern men's streetwear across Heliopolis, Mohandessin, Shubra & Sheikh Zayed.",
                "ستريت وير رجالي عصري في فروع مصر الجديدة والمهندسين وشبرا والشيخ زايد."
              )}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={`https://www.instagram.com/${settings.instagram_handle}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs text-white/70 transition hover:border-white/30 hover:text-white"
              >
                <Instagram className="h-3.5 w-3.5" />@{settings.instagram_handle}
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs text-white/70 transition hover:border-white/30 hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                01113620712
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              {t("Store", "المتجر")}
            </h4>
            <ul className="space-y-2.5 text-xs text-white/60">
              <li>
                <Link href="/shop" className="hover:text-white">
                  {t("All Collection", "كل المنتجات")}
                </Link>
              </li>
              <li>
                <Link href="/shop?drop=new" className="hover:text-white">
                  {t("New Arrivals", "وصل حديثاً")}
                </Link>
              </li>
              <li>
                <Link href="/#showrooms" className="hover:text-white">
                  {t("4 Cairo & Giza Showrooms", "فروع القاهرة والجيزة")}
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white">
                  {t("Track Order", "تتبع الطلب")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery & Admin */}
          <div>
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              {t("Service", "الخدمات")}
            </h4>
            <ul className="space-y-2.5 text-xs text-white/55">
              <li>{t("Cairo & Giza Express Delivery", "توصيل سريع للقاهرة والجيزة")}</li>
              <li>{t("Cash on Delivery · InstaPay · Vodafone Cash", "كاش · إنستاباي · فودافون كاش")}</li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/40 transition hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t("Admin Portal", "بوابة الإدارة")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-[11px] text-white/35 sm:flex-row">
          <p>
            © {new Date().getFullYear()} SEEN 4 Clothes (@{settings.instagram_handle})
          </p>
          <p className="font-mono text-[10px] uppercase tracking-widest">
            CAIRO & GIZA, EGYPT
          </p>
        </div>
      </div>
    </footer>
  );
}
