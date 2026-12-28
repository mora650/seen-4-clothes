"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

export function AnnouncementBar() {
  const { settings } = useStore();
  const { locale } = useLanguage();

  const text =
    locale === "ar" ? settings.announcement_ar : settings.announcement_en;

  if (!text) return null;

  return (
    <div className="no-print relative z-50 border-b border-white/[0.08] bg-[#0a0a0e] px-4 py-2 text-center">
      <p className="flex items-center justify-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/85 sm:text-[11px]">
        <Sparkles className="h-3 w-3 shrink-0 text-white/70" />
        <span>{text}</span>
      </p>
    </div>
  );
}
