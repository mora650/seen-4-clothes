"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { isAdminRoute } from "@/lib/admin-route";

export function FloatingConcierge() {
  const pathname = usePathname();
  const { settings } = useStore();

  if (isAdminRoute(pathname)) return null;

  const cleanNumber =
    settings.whatsapp_number.replace(/\D/g, "") || "201113620712";

  const isPdp = Boolean(pathname?.startsWith("/product/"));

  return (
    <a
      href={`https://wa.me/${cleanNumber}?text=${encodeURIComponent(
        "Hello SEEN 4 clothes (@seenfor.eg), I'd like assistance with sizing or placing an order."
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      title="WhatsApp 01113620712"
      aria-label="WhatsApp Concierge"
      className={`no-print fixed end-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0b0b10]/88 text-emerald-400 shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-emerald-400/50 hover:bg-[#101614] sm:bottom-6 sm:end-6 sm:h-11 sm:w-11 ${
        isPdp
          ? "bottom-24"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))]"
      }`}
    >
      <MessageCircle className="h-5 w-5" />
    </a>
  );
}
