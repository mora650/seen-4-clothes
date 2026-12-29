"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const HeroScene3D = dynamic(() => import("@/components/3d/HeroScene3D"), {
  ssr: false,
});

export function HeroCanvasWrapper({
  scrollProgress = 0,
}: {
  scrollProgress?: number;
}) {
  const [canUseWebGL, setCanUseWebGL] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (gl) setCanUseWebGL(true);
    } catch {
      setCanUseWebGL(false);
    }
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050507]">
      {/* Mobile & Tablet Centered Studio Key Halo (< 1024px) */}
      <div
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "radial-gradient(ellipse 68% 68% at 50% 48%, rgba(214, 224, 245, 0.14) 0%, rgba(125, 142, 175, 0.05) 48%, transparent 76%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "radial-gradient(ellipse 52% 14% at 50% 84%, rgba(214, 224, 245, 0.08) 0%, transparent 75%)",
        }}
      />

      {/* Desktop Right-Stage Cyclorama Key Halo (>= 1024px) */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            "radial-gradient(ellipse 44% 50% at 72% 48%, rgba(214, 224, 245, 0.13) 0%, rgba(125, 142, 175, 0.045) 46%, transparent 74%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            "radial-gradient(ellipse 32% 9% at 72% 78%, rgba(214, 224, 245, 0.075) 0%, transparent 75%)",
        }}
      />

      {/* Live Unobstructed Three.js Mirror-Chrome 3D SEEN ✓✓ 4 clothes Sculpture */}
      {canUseWebGL ? (
        <div className="relative z-10 h-full w-full">
          <HeroScene3D scrollProgress={scrollProgress} />
        </div>
      ) : (
        <div className="relative z-10 flex h-full w-full items-center justify-end pe-10 md:pe-28">
          <div className="hidden flex-col items-end gap-4 md:flex">
            <Image
              src="/logo-white.png"
              alt="SEEN 4 clothes"
              width={260}
              height={130}
              className="h-auto w-64 object-contain opacity-90 drop-shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/45">
              CAIRO ATELIER · EST. @SEENFOR.EG
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
