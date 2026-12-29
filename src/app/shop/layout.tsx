import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo-catalog";

export const metadata: Metadata = {
  title: "Shop Men's Streetwear Collection — Hoodies, Tees, Sets & Cargos",
  description:
    "Browse the official SEEN 4 Clothes (SEEN-4 / @seenfor.eg) collection — 40+ heavyweight hoodies, graphic t-shirts, tracksuits, shirts, denim & cargos with Egypt-wide delivery.",
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    title: "Shop SEEN 4 Clothes Official Collection (@seenfor.eg)",
    description:
      "Shop heavyweight men's streetwear, oversized hoodies, graphic tees, cargos & sets across Cairo, Giza & all 27 Egyptian governorates.",
    url: `${SITE_URL}/shop`,
    type: "website",
  },
};

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
