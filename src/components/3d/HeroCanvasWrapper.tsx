"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const HeroScene3D = dynamic(() => import("@/components/3d/HeroScene3D"), {
  ssr: false,
  loading: () => <ChromeFallbackMonolith />,
});

function ChromeFallbackMonolith() {
  return (
    <div className="relative flex h-full w-full items-center justify-end overflow-hidden pe-8 md:pe-24">
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-white/[0.04] blur-[110px]" />
      <div className="animate-float-chrome relative flex h-64 w-64 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-white/15 via-white/5 to-transparent p-10 shadow-[0_0_90px_rgba(255,255,255,0.08)] md:h-80 md:w-80">
        <Image
          src="/logo-white.png"
          alt="SEEN 4 clothes"
          width={220}
          height={110}
          className="h-auto w-full object-contain opacity-90 drop-shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
        />
      </div>
    </div>
  );
}

export function HeroCanvasWrapper({
  scrollProgress = 0,
}: {
  scrollProgress?: number;
}) {
  const [canUseWebGL, setCanUseWebGL] = useState(true);

  useEffect(() => {
    try {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion) {
        setCanUseWebGL(false);
        return;
      }
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setCanUseWebGL(false);
    } catch {
      setCanUseWebGL(false);
    }
  }, []);

  if (!canUseWebGL) {
    return <ChromeFallbackMonolith />;
  }

  return <HeroScene3D scrollProgress={scrollProgress} />;
}
