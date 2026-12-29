import type { Metadata } from "next";
import { getServerProductBySlug, SITE_URL } from "@/lib/seo-catalog";

type ProductLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getServerProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: true },
    };
  }

  const effectivePrice = product.sale_price_egp ?? product.price_egp;
  const formattedPrice = `EGP ${effectivePrice.toLocaleString("en-US")}`;
  const title = `${product.name_en} — ${formattedPrice}`;
  const description = `${product.name_en} by SEEN 4 Clothes (SEEN-4 / @seenfor.eg). ${
    product.description_en ||
    "Heavyweight luxury Egyptian men's streetwear."
  } Order online for ${formattedPrice} with express delivery across Cairo, Giza & all 27 Egyptian governorates.`;
  const primaryImage = product.images[0] || "/logo-original.jpg";
  const absoluteImage = primaryImage.startsWith("http")
    ? primaryImage
    : `${SITE_URL}${primaryImage}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name_en} | SEEN 4 Clothes (@seenfor.eg)`,
      description,
      url: `${SITE_URL}/product/${product.slug}`,
      type: "website",
      siteName: "SEEN 4 Clothes",
      images: [
        {
          url: absoluteImage,
          alt: `${product.name_en} — SEEN 4 Clothes Official Website`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name_en} — ${formattedPrice} | SEEN 4 Clothes`,
      description,
      images: [absoluteImage],
    },
  };
}

export default async function ProductLayout({
  children,
  params,
}: ProductLayoutProps) {
  const { slug } = await params;
  const product = await getServerProductBySlug(slug);

  if (!product) {
    return <>{children}</>;
  }

  const effectivePrice = product.sale_price_egp ?? product.price_egp;
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const productUrl = `${SITE_URL}/product/${product.slug}`;
  const images = product.images.map((img) =>
    img.startsWith("http") ? img : `${SITE_URL}${img}`
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${productUrl}#product`,
        name: product.name_en,
        sku: product.sku,
        image: images.length > 0 ? images : [`${SITE_URL}/logo-original.jpg`],
        description:
          product.description_en ||
          `${product.name_en} — Curated menswear by SEEN 4 Clothes (@seenfor.eg).`,
        brand: {
          "@type": "Brand",
          name: "SEEN 4 Clothes",
        },
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "EGP",
          price: effectivePrice,
          availability:
            totalStock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@type": "Organization",
            name: "SEEN 4 Clothes",
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "SEEN 4 Clothes",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Shop Collection",
            item: `${SITE_URL}/shop`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name_en,
            item: productUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      {children}
    </>
  );
}
