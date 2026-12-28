import type { Metadata } from "next";
import { Bodoni_Moda, Cairo, Inter, JetBrains_Mono, Syne } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["600", "700", "900"],
  variable: "--font-bodoni",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SEEN 4 Clothes (@seenfor.eg) — 3D Luxury Egyptian Menswear",
    template: "%s | SEEN 4 Clothes (@seenfor.eg)",
  },
  description:
    "SEEN 4 clothes — Heavyweight Egyptian cotton streetwear engineered in Cairo. Shop oversized hoodies, tees, parachute cargos, and monochrome sets with nationwide Egypt delivery.",
  keywords: [
    "SEEN 4 clothes",
    "SEEN Men's Wear",
    "seenfor.eg",
    "Egyptian streetwear",
    "Cairo menswear",
    "oversized hoodies Egypt",
    "heavyweight t-shirts Egypt",
  ],
  openGraph: {
    title: "SEEN 4 Clothes (@seenfor.eg) — Luxury Streetwear",
    description:
      "BE SEEN. OWN THE SILHOUETTE. Heavyweight 450 GSM Egyptian cotton engineered in Cairo.",
    type: "website",
    locale: "en_EG",
    siteName: "SEEN 4 Clothes",
    images: [
      {
        url: "/logo-original.jpg",
        width: 1080,
        height: 1080,
        alt: "SEEN 4 clothes Official Logo",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${syne.variable} ${inter.variable} ${cairo.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#050506] text-[#f5f5f7] antialiased selection:bg-white selection:text-black">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
