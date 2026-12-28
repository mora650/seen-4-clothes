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
    { href: "/shop?drop=new", label: t("New Arrivals", "وصل حديثاً") },
    { href: "/#lookbook", label: t("Lookbook", "لوك بوك") },
    { href: "/#showrooms", label: t("Showrooms", "الفروع") },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.06] bg-[#050506]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/75 transition hover:bg-white/[0.06] hover:text-white md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Clean Brand Logo */}
        <Link href="/" className="group flex items-center">
          <BrandLogo size="md" showHandle={false} />
        </Link>

        {/* Spacious Desktop Nav */}
        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                  active ? "text-white" : "text-white/55 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Minimal Right Actions */}
        <div className="flex items-center gap-4">
          <Link
            href="/track"
            className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-white/50 transition hover:text-white sm:inline-block"
          >
            {t("Track", "تتبع")}
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            title={t("Switch to Arabic", "التبديل للإنجليزية")}
            className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/65 transition hover:text-white"
          >
            {locale === "en" ? "عربي" : "EN"}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-black transition hover:bg-white/90"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="font-mono">{itemCount}</span>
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
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: locale === "ar" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: locale === "ar" ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col border-e border-white/10 bg-[#08080b] p-6"
            >
              <div className="mb-8 flex items-center justify-between">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-white/10 p-2 text-white/75"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="border-b border-white/[0.06] pb-3 text-sm font-semibold uppercase tracking-[0.16em] text-white/85"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/track"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/[0.06] pb-3 text-sm font-semibold uppercase tracking-[0.16em] text-white/70"
                >
                  {t("Track Order", "تتبع الطلب")}
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 pt-2 font-mono text-xs uppercase tracking-widest text-white/50"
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
