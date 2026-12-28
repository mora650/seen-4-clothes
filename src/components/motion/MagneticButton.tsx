"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "outline" | "ghost";
  strength?: number;
}

export function MagneticButton({
  children,
  className,
  variant = "primary",
  strength = 0.25,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setPos({ x, y });
  };

  const handleMouseLeave = () => setPos({ x: 0, y: 0 });

  const baseStyles =
    variant === "primary"
      ? "bg-white text-black hover:bg-[#e5e8ef] shadow-[0_0_30px_rgba(255,255,255,0.18)]"
      : variant === "outline"
        ? "border border-white/20 bg-white/[0.03] text-white hover:border-white/50 hover:bg-white/[0.08]"
        : "text-white/80 hover:text-white hover:bg-white/[0.06]";

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 260, damping: 18, mass: 0.4 }}
      className="inline-block"
    >
      <button
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] transition-colors disabled:opacity-50",
          baseStyles,
          className
        )}
        {...props}
      >
        {children}
      </button>
    </motion.div>
  );
}
