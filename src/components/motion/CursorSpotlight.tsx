"use client";

import React, { useEffect, useRef } from "react";

/**
 * Ambient pointer-tracking chrome spotlight for desktop luxury atmosphere.
 * Pure CSS custom property update via rAF — zero React re-renders.
 */
export function CursorSpotlight() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;

    let rafId = 0;
    let mx = window.innerWidth * 0.65;
    let my = window.innerHeight * 0.35;

    const update = () => {
      el.style.setProperty("--mx", `${mx}px`);
      el.style.setProperty("--my", `${my}px`);
      rafId = 0;
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-30 hidden opacity-100 transition-opacity duration-500 md:block"
      style={{
        background:
          "radial-gradient(620px circle at var(--mx, 65%) var(--my, 35%), rgba(255,255,255,0.055), transparent 60%)",
      }}
    />
  );
}
