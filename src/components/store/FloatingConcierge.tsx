"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

export function FloatingConcierge() {
  const pathname = usePathname();
  const { settings } = useStore();
  const { t } = useLanguage();

  if (pathname?.startsWith("/admin")) return null;

  const cleanNumber = settings.whatsapp_number.replace(/\D/g, "") || "201113620712";

  return (
    <a
      href={`https://wa.me/${cleanNumber}?text=${encodeURIComponent(
        "أهلاً SEEN 4 clothes (@seenfor.eg) 🖤 محتاج مساعدة في اختيار المقاس أو الطلب"
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Concierge"
      className="no-print group fixed bottom-5 end-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0b0b10]/85 px-4 py-2.5 text-xs font-bold text-white shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400/50 hover:bg-[#101318]"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </span>
      <MessageCircle className="h-4 w-4 text-emerald-400" />
      <span className="hidden font-mono text-[11px] tracking-wider sm:inline">
        {t("VIP Concierge", "تواصل واتساب")}
      </span>
    </a>
  );
}
