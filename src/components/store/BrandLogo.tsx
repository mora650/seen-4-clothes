"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showHandle?: boolean;
  handle?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 82, height: 41, imgClass: "h-7 w-auto" },
  md: { width: 108, height: 54, imgClass: "h-9 w-auto" },
  lg: { width: 156, height: 78, imgClass: "h-12 w-auto sm:h-14" },
};

export function BrandLogo({
  size = "md",
  variant = "light",
  showHandle = false,
  handle = "seenfor.eg",
  className,
}: BrandLogoProps) {
  const dims = SIZE_MAP[size];
  const src = variant === "dark" ? "/logo-black.png" : "/logo-white.png";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <Image
        src={src}
        alt="SEEN 4 clothes"
        width={dims.width}
        height={dims.height}
        priority
        className={cn(
          "object-contain select-none transition-transform duration-300 group-hover:scale-[1.03]",
          dims.imgClass
        )}
      />
      {showHandle && (
        <span
          className={cn(
            "hidden border-s ps-3 font-mono text-[10px] uppercase tracking-[0.22em] sm:inline-block",
            variant === "dark"
              ? "border-black/15 text-black/60"
              : "border-white/15 text-white/45"
          )}
        >
          @{handle}
        </span>
      )}
    </div>
  );
}
