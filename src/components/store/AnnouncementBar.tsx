"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

export function AnnouncementBar() {
  const { settings } = useStore();
  const { locale } = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  const text =
    locale === "ar" ? settings.announcement_ar : settings.announcement_en;

  if (!text || dismissed) return null;

  return (
    <div className="no-print relative z-50 border-b border-white/[0.06] bg-[#070709] px-10 py-2 text-center">
      <p className="truncate font-mono text-[10px] tracking-[0.2em] text-white/60">
        {text}
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-white/35 transition hover:text-white/80"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
