"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { isAdminRoute } from "@/lib/admin-route";

export function AnnouncementBar() {
  const pathname = usePathname();
  const { settings } = useStore();
  const [dismissed, setDismissed] = useState(false);

  if (isAdminRoute(pathname)) return null;

  const text = settings.announcement_en;
  if (!text || dismissed) return null;

  return (
    <div className="no-print relative z-50 border-b border-white/[0.07] bg-[#07070a] px-10 py-2.5 text-center">
      <p className="truncate font-mono text-xs font-medium tracking-[0.16em] text-white/80 sm:text-[13px]">
        {text}
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute end-4 top-1/2 -translate-y-1/2 p-1 text-white/45 transition hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
