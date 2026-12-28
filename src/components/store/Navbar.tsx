"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { BrandLogo } from "@/components/store/BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = [
    { href: "/shop", label: t("Shop", "المتجر") },
    { href: "/shop?drop=new", label: t("New In", "جديدنا") },
    { href: "/#lookbook", label: t("Lookbook", "لوك بوك") },
    { href: "/#showrooms", label: t("Showrooms", "الفروع") },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.07] bg-[#070708]/90 backdrop-blur-xl">
      <div className="mx-auto grid h-[72px] max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
        {/* Left Zone: Mobile Trigger OR Clean Editorial Links */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-9 w-9 items-center justify-center text-white/80 transition hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                    active ? "text-white" : "text-white/55 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center Zone: Symmetrical Luxury Fashion-House Logo */}
        <div className="flex justify-center">
          <Link href="/" className="group flex items-center">
            <BrandLogo size="md" showHandle={false} />
          </Link>
        </div>

        {/* Right Zone: Minimal Actions */}
        <div className="flex items-center justify-end gap-5">
          <Link
            href="/track"
            className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-white/55 transition hover:text-white sm:inline-block"
          >
            {t("Track", "تتبع")}
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            title={t("Switch to Arabic", "التبديل للإنجليزية")}
            className="font-mono text-[11px] font-medium uppercase tracking-wider text-white/65 transition hover:text-white"
          >
            {locale === "en" ? "عربي" : "EN"}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="inline-flex items-center gap-2 rounded-[2px] bg-[#f4f1ea] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0b0d] transition hover:bg-white"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("Bag", "الحقيبة")}</span>
            <span className="font-mono">({itemCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: locale === "ar" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: locale === "ar" ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col border-e border-white/10 bg-[#070708] p-6"
            >
              <div className="mb-10 flex items-center justify-between">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 text-white/70 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-col gap-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="border-b border-white/[0.06] pb-3.5 text-xs font-medium uppercase tracking-[0.22em] text-white/85"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/track"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/[0.06] pb-3.5 text-xs font-medium uppercase tracking-[0.22em] text-white/65"
                >
                  {t("Track Order", "تتبع الطلب")}
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 pt-2 font-mono text-[11px] uppercase tracking-widest text-white/45"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {t("Admin Portal", "بوابة الإدارة")}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
