import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://seen-4-clothes.vercel.app"
  ).replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1 },
    { url: `${baseUrl}/shop`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/track`, lastModified: new Date(), priority: 0.6 },
  ];

  let productEntries: Array<{ slug: string; created_at?: string | null }> =
    INITIAL_PRODUCTS.filter((p) => p.is_active).map((p) => ({
      slug: p.slug,
      created_at: p.created_at,
    }));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data } = await supabase
        .from("seen_products")
        .select("slug, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(2000);

      if (data && data.length > 0) {
        productEntries = data;
      }
    } catch {
      // Fallback to INITIAL_PRODUCTS cleanly
    }
  }

  const productRoutes: MetadataRoute.Sitemap = productEntries.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: p.created_at ? new Date(p.created_at) : new Date(),
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
