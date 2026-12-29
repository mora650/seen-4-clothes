"use client";

import React from "react";

interface DiscountBadgeProps {
  discountPct: number;
  isNew?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Architectural Split Obsidian & Liquid-Platinum Discount Tag (`SALE | -17%`)
 * Designed for razor-sharp legibility on both dark and light streetwear photography.
 */
export function DiscountBadge({
  discountPct,
  isNew = false,
  size = "sm",
  className = "",
}: DiscountBadgeProps) {
  if (discountPct > 0) {
    const isMd = size === "md";
    return (
      <div
        className={`inline-flex items-stretch overflow-hidden rounded-[3px] border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md ${className}`}
      >
        <span
          className={`flex items-center bg-[#060609]/92 font-mono font-semibold uppercase tracking-[0.18em] text-white/90 ${
            isMd ? "px-2.5 py-1.5 text-[11px]" : "px-2 py-1 text-[10px]"
          }`}
        >
          SALE
        </span>
        <span
          className={`relative flex items-center overflow-hidden bg-gradient-to-b from-white via-[#f4f6fa] to-[#d8dee9] font-mono font-black tracking-tight text-[#050507] ${
            isMd ? "px-3 py-1.5 text-xs" : "px-2.5 py-1 text-[11px]"
          }`}
        >
          <span className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]" />
          <span className="relative">-{discountPct}%</span>
        </span>
      </div>
    );
  }

  if (isNew) {
    return (
      <span
        className={`inline-flex items-center rounded-[3px] border border-white/25 bg-[#060609]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_6px_20px_rgba(0,0,0,0.55)] backdrop-blur-md ${className}`}
      >
        NEW DROP
      </span>
    );
  }

  return null;
}
