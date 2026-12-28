import type { Metadata } from "next";
import {
  Bodoni_Moda,
  Cairo,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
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
    default: "SEEN 4 Clothes (@seenfor.eg) — Cairo Menswear Atelier",
    template: "%s | SEEN 4 Clothes",
  },
  description:
    "SEEN 4 clothes — Curated heavyweight menswear & streetwear across 4 Cairo & Giza showrooms. Express delivery in Cairo & Giza.",
  keywords: [
    "SEEN 4 clothes",
    "SEEN Men's Wear",
    "seenfor.eg",
    "Egyptian streetwear",
    "Cairo menswear",
    "Heliopolis menswear",
    "Sheikh Zayed streetwear",
  ],
  openGraph: {
    title: "SEEN 4 Clothes (@seenfor.eg) — Cairo Menswear Atelier",
    description:
      "DRIP IN EVERY FIT. Curated heavyweight streetwear across 4 Cairo & Giza showrooms.",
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
      className={`${bodoni.variable} ${jakarta.variable} ${cairo.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#070708] text-[#f5f5f7] antialiased selection:bg-[#0a0a0c] selection:text-[#f4f1ea]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
