"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, MessageCircle, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/store/BrandLogo";

export function Footer() {
  const pathname = usePathname();
  const { settings } = useStore();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="no-print border-t border-white/[0.08] bg-[#040405] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          {/* Brand Column */}
          <div>
            <BrandLogo size="md" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              Modern men&apos;s streetwear across Heliopolis, Mohandessin, Shubra &amp; Sheikh Zayed.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={`https://www.instagram.com/${settings.instagram_handle}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[2px] border border-white/15 px-4 py-2 text-xs font-medium text-white/80 transition hover:border-white/40 hover:text-white sm:text-[13px]"
              >
                <Instagram className="h-4 w-4" />@{settings.instagram_handle}
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[2px] border border-white/15 px-4 py-2 font-mono text-xs text-white/80 transition hover:border-white/40 hover:text-white sm:text-[13px]"
              >
                <MessageCircle className="h-4 w-4" />
                01113620712
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-white/45">
              Store
            </h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <Link href="/shop" className="hover:text-white">
                  All Collection
                </Link>
              </li>
              <li>
                <Link href="/shop?drop=new" className="hover:text-white">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/#showrooms" className="hover:text-white">
                  4 Cairo &amp; Giza Showrooms
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery & Admin */}
          <div>
            <h4 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-white/45">
              Service
            </h4>
            <ul className="space-y-3 text-sm text-white/65">
              <li>Cairo &amp; Giza Express Delivery</li>
              <li>Cash on Delivery · InstaPay · Vodafone Cash</li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 font-mono text-xs text-white/45 transition hover:text-white"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-white/45 sm:flex-row">
          <p>
            © {new Date().getFullYear()} SEEN 4 Clothes (@{settings.instagram_handle})
          </p>
          <p className="font-mono text-xs uppercase tracking-widest">
            CAIRO &amp; GIZA, EGYPT
          </p>
        </div>
      </div>
    </footer>
  );
}
