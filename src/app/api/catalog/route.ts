import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type {
  Category,
  Coupon,
  Product,
  ShippingRate,
  SiteSettings,
} from "@/types/store";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.json({ live: false }, { status: 200 });
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [catRes, prodRes, varRes, shipRes, cpnRes, setRes] =
      await Promise.all([
        supabase.from("seen_categories").select("*").order("sort_order"),
        supabase
          .from("seen_products")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(2000),
        supabase.from("seen_product_variants").select("*").limit(10000),
        supabase.from("seen_shipping_rates").select("*"),
        supabase.from("seen_coupons").select("*"),
        supabase.from("seen_site_settings").select("*"),
      ]);

    const variants = (varRes.data || []) as Product["variants"];
    const products: Product[] = (
      (prodRes.data || []) as Omit<Product, "variants">[]
    ).map((p) => ({
      ...p,
      price_egp: Number(p.price_egp),
      sale_price_egp:
        p.sale_price_egp !== null ? Number(p.sale_price_egp) : null,
      variants: variants.filter((v) => v.product_id === p.id),
    }));

    const categories = (catRes.data || []) as Category[];
    const shippingRates = ((shipRes.data || []) as ShippingRate[]).map((r) => ({
      ...r,
      fee_egp: Number(r.fee_egp),
    }));
    const coupons = ((cpnRes.data || []) as Coupon[]).map((c) => ({
      ...c,
      discount_value: Number(c.discount_value),
      min_order_egp: Number(c.min_order_egp),
    }));
    const mainSetting = (setRes.data || []).find(
      (r: { key: string; value?: unknown }) => r.key === "main"
    );
    const settings = (mainSetting?.value || null) as Partial<SiteSettings> | null;

    return NextResponse.json(
      {
        live: true,
        categories,
        products,
        shippingRates,
        coupons,
        settings,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
        },
      }
    );
  } catch {
    return NextResponse.json({ live: false }, { status: 500 });
  }
}
