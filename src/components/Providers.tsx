"use client";

import React from "react";
import { LanguageProvider } from "@/context/LanguageContext";
import { StoreProvider } from "@/context/StoreContext";
import { CartProvider } from "@/context/CartContext";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { Navbar } from "@/components/store/Navbar";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";
import { FloatingConcierge } from "@/components/store/FloatingConcierge";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <StoreProvider>
        <CartProvider>
          <SmoothScrollProvider>
            <div className="flex min-h-screen flex-col bg-[#050506] text-[#f5f5f7]">
              <AnnouncementBar />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <CartDrawer />
              <CursorSpotlight />
              <FloatingConcierge />
            </div>
          </SmoothScrollProvider>
        </CartProvider>
      </StoreProvider>
    </LanguageProvider>
  );
}
