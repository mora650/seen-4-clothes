"use client";

import React from "react";

interface DiscountBadgeProps {
  discountPct: number;
  isNew?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Sleek Luxury Crimson-Ruby Pill Discount Badge (`-17%`)
 * Uses clean sans-serif tabular numerals (zero slashed zeros) for crisp legibility.
 */
export function DiscountBadge({
  discountPct,
  isNew = false,
  size = "sm",
  className = "",
}: DiscountBadgeProps) {
  if (discountPct > 0) {
    const isMd = size === "md";
    const posClass = className.includes("absolute") ? "" : "relative";
    return (
      <span
        className={`${posClass} inline-flex items-center justify-center overflow-hidden rounded-full border border-white/20 bg-gradient-to-br from-[#e11d48] via-[#be123c] to-[#9f1239] font-sans font-bold tabular-nums leading-none tracking-[-0.01em] text-white shadow-[0_6px_18px_rgba(190,18,60,0.45),0_2px_6px_rgba(0,0,0,0.5)] ${
          isMd ? "px-3.5 py-1.5 text-[13px]" : "px-2.5 py-1 text-xs"
        } ${className}`}
      >
        <span className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]" />
        <span className="relative">-{discountPct}%</span>
      </span>
    );
  }

  if (isNew) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full border border-white/20 bg-black/75 px-3 py-1 font-sans text-[10px] font-semibold uppercase leading-none tracking-[0.14em] text-white shadow-[0_4px_14px_rgba(0,0,0,0.45)] backdrop-blur-md ${className}`}
      >
        NEW
      </span>
    );
  }

  return null;
}
