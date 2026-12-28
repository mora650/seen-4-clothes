import type { MetadataRoute } from "next";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seenfor.vercel.app";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1 },
    { url: `${baseUrl}/shop`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/track`, lastModified: new Date(), priority: 0.6 },
  ];

  const productRoutes: MetadataRoute.Sitemap = INITIAL_PRODUCTS.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(p.created_at),
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
