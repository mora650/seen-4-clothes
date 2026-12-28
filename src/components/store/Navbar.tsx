"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BrandLogo } from "@/components/store/BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = [
    { href: "/shop", label: "Shop" },
    { href: "/shop?drop=new", label: "New In" },
    { href: "/#lookbook", label: "Lookbook" },
    { href: "/#showrooms", label: "Showrooms" },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.08] bg-[#050507]/90 backdrop-blur-xl">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
        {/* Left Zone */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center text-white/85 transition hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.16em] transition ${
                    active ? "text-white" : "text-white/65 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center Zone: Symmetrical Fashion-House Logo */}
        <div className="flex justify-center">
          <Link href="/" className="group flex items-center">
            <BrandLogo size="md" showHandle={false} />
          </Link>
        </div>

        {/* Right Zone */}
        <div className="flex items-center justify-end gap-6">
          <Link
            href="/track"
            className="hidden whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.16em] text-white/65 transition hover:text-white sm:inline-block"
          >
            Track Order
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="inline-flex items-center gap-2 rounded-[2px] bg-white px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-white/90"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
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
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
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
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col gap-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="border-b border-white/[0.06] pb-3.5 text-sm font-medium uppercase tracking-[0.18em] text-white/90"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/track"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/[0.06] pb-3.5 text-sm font-medium uppercase tracking-[0.18em] text-white/70"
                >
                  Track Order
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 pt-2 font-mono text-xs uppercase tracking-widest text-white/50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Portal
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
