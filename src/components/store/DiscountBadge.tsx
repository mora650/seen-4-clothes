"use client";

import React from "react";

interface DiscountBadgeProps {
  discountPct: number;
  isNew?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Haute-Couture Frosted Obsidian Glass & Ruby-Jewel Discount Pill (`● 17% OFF`)
 * Specular rim + subtle glowing ruby dot — never clashes with garment colors.
 */
export function DiscountBadge({
  discountPct,
  isNew = false,
  size = "sm",
  className = "",
}: DiscountBadgeProps) {
  const posClass = className.includes("absolute") ? "" : "relative";

  if (discountPct > 0) {
    const isMd = size === "md";
    return (
      <span
        className={`${posClass} inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-[#08080c]/82 font-sans font-bold uppercase tabular-nums leading-none tracking-[0.06em] text-white ring-1 ring-white/18 backdrop-blur-xl shadow-[0_8px_22px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] ${
          isMd
            ? "px-3.5 py-1.5 text-xs"
            : "px-2 py-1 text-[10px] sm:px-2.5 sm:py-1.5 sm:text-[11px]"
        } ${className}`}
      >
        <span className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]" />
        <span className="relative h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff3355] shadow-[0_0_8px_rgba(255,51,85,0.95)]" />
        <span className="relative">{discountPct}% OFF</span>
      </span>
    );
  }

  if (isNew) {
    return (
      <span
        className={`${posClass} inline-flex items-center gap-1.5 rounded-full bg-[#08080c]/80 px-2.5 py-1.5 font-sans text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-white/95 ring-1 ring-white/18 backdrop-blur-xl shadow-[0_6px_18px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] ${className}`}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/90" />
        <span>NEW</span>
      </span>
    );
  }

  return null;
}
