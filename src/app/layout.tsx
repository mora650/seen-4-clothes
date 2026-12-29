import type { Metadata, Viewport } from "next";
import {
  Bodoni_Moda,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import { SEEN_BRANCHES } from "@/lib/seed-data";
import { SITE_URL } from "@/lib/seo-catalog";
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

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const STORE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "SEEN 4 Clothes",
      alternateName: [
        "SEEN-4 Clothes",
        "SEEN-4 Clothes Website",
        "SEEN 4 Clothes Official Website",
        "SEEN Men's Wear",
        "seenfor.eg",
        "سين للملابس",
      ],
      url: SITE_URL,
      inLanguage: "en-EG",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/shop?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "ClothingStore",
      "@id": `${SITE_URL}/#organization`,
      name: "SEEN 4 Clothes",
      alternateName: [
        "SEEN-4 Clothes",
        "SEEN Men's Wear",
        "seenfor.eg",
        "سين للملابس الرجالي",
      ],
      url: SITE_URL,
      logo: `${SITE_URL}/logo-original.jpg`,
      image: `${SITE_URL}/logo-original.jpg`,
      telephone: "+201113620712",
      priceRange: "EGP 550 - EGP 2500",
      currenciesAccepted: "EGP",
      paymentAccepted: "Cash on Delivery, InstaPay, Vodafone Cash",
      openingHours: "Mo-Su 12:00-23:59",
      areaServed: {
        "@type": "Country",
        name: "Egypt",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Cairo & Giza",
        addressCountry: "EG",
      },
      sameAs: ["https://www.instagram.com/seenfor.eg/"],
      department: SEEN_BRANCHES.map((branch) => ({
        "@type": "ClothingStore",
        name: `SEEN 4 Clothes — ${branch.name_en}`,
        telephone: "+201113620712",
        openingHours: "Mo-Su 12:00-23:59",
        hasMap: branch.maps_url,
        address: {
          "@type": "PostalAddress",
          streetAddress: branch.address_en,
          addressLocality: branch.id.includes("zayed")
            ? "Sheikh Zayed, Giza"
            : "Cairo",
          addressCountry: "EG",
        },
      })),
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050507",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "SEEN 4 Clothes",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SEEN 4 Clothes",
  },
  title: {
    default:
      "SEEN 4 Clothes Official Website (@seenfor.eg) | SEEN-4 Men's Streetwear Egypt",
    template: "%s | SEEN 4 Clothes (@seenfor.eg)",
  },
  description:
    "Official SEEN 4 Clothes (SEEN-4 / @seenfor.eg) website — Shop heavyweight men's streetwear, oversized hoodies, graphic tees, parachute cargos & tracksuit sets in Egypt. Visit our 4 Cairo & Giza showrooms (Heliopolis, Mohandessin, Shubra, Sheikh Zayed) or order online nationwide.",
  keywords: [
    "SEEN-4 clothes",
    "SEEN-4 clothes website",
    "SEEN 4 clothes",
    "SEEN 4 clothes website",
    "seen 4 clothes egypt",
    "seen4clothes",
    "seenfor.eg",
    "SEEN Men's Wear",
    "SEEN Men's Wear Egypt",
    "seen clothes cairo",
    "سين للملابس",
    "سين للملابس الرجالي",
    "براند سين للملابس",
    "Egyptian streetwear brand",
    "Cairo menswear showrooms",
    "oversized hoodies Egypt",
    "mens tracksuits Egypt",
  ],
  openGraph: {
    title:
      "SEEN 4 Clothes Official Website (@seenfor.eg) | SEEN-4 Men's Streetwear Egypt",
    description:
      "DRIP IN EVERY FIT. Curated heavyweight streetwear across 4 Cairo & Giza showrooms — Heliopolis, Mohandessin, Shubra & Sheikh Zayed.",
    type: "website",
    locale: "en_EG",
    siteName: "SEEN 4 Clothes",
    url: SITE_URL,
    images: [
      {
        url: "/logo-original.jpg",
        width: 1080,
        height: 1080,
        alt: "SEEN 4 clothes Official Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEEN 4 Clothes Official Website (@seenfor.eg)",
    description:
      "DRIP IN EVERY FIT. Heavyweight Egyptian menswear across 4 Cairo & Giza showrooms.",
    images: ["/logo-original.jpg"],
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
      dir="ltr"
      className={`${bodoni.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#050507] text-white antialiased selection:bg-white selection:text-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
