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
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion) return;
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (gl) setCanUseWebGL(true);
    } catch {
      setCanUseWebGL(false);
    }
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Editorial Chiaroscuro Fashion Studio Backdrop on the Right Half */}
      <div className="pointer-events-none absolute inset-y-0 end-0 w-full md:w-[58%]">
        <Image
          src="/products/DhVaAkwpfY7.webp"
          alt="SEEN 4 clothes Atelier"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 58vw"
          className="object-cover object-center opacity-35 grayscale contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070708] via-[#070708]/60 to-[#070708]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070708] via-transparent to-[#070708]/75" />
      </div>

      {/* Live Three.js Mirror-Chrome 3D SEEN ✓✓ Sculpture */}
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
