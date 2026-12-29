import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";
import type { Product } from "@/types/store";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://seen-4-clothes.vercel.app"
).replace(/\/+$/, "");

export const getServerProductBySlug = cache(
  async (slug: string): Promise<Product | null> => {
    const cleanSlug = decodeURIComponent(slug || "").trim();
    if (!cleanSlug) return null;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data: prod } = await supabase
          .from("seen_products")
          .select("*")
          .eq("slug", cleanSlug)
          .eq("is_active", true)
          .maybeSingle();

        if (prod) {
          const { data: variants } = await supabase
            .from("seen_product_variants")
            .select("*")
            .eq("product_id", prod.id);

          return {
            ...(prod as Omit<Product, "variants">),
            price_egp: Number(prod.price_egp),
            sale_price_egp:
              prod.sale_price_egp !== null ? Number(prod.sale_price_egp) : null,
            variants: (variants || []) as Product["variants"],
          };
        }
      } catch {
        // Fallback to seed data cleanly
      }
    }

    return (
      INITIAL_PRODUCTS.find((p) => p.slug === cleanSlug && p.is_active) || null
    );
  }
);
