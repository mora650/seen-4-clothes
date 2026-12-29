"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ShippingRate,
  SiteSettings,
} from "@/types/store";
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SHIPPING_RATES,
  INITIAL_SITE_SETTINGS,
} from "@/lib/seed-data";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { normalizeEgyptianPhone } from "@/lib/utils";
import { isAdminRoute } from "@/lib/admin-route";

const STORAGE_KEY = "seenfor_eg_store_v3";
export const ADMIN_PASSCODE_SESSION_KEY = "seen_admin_passcode";

function getStoredAdminPasscode(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ADMIN_PASSCODE_SESSION_KEY);
}

interface PersistedStore {
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  shippingRates: ShippingRate[];
  orders: Order[];
  settings: SiteSettings;
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  shippingRates: ShippingRate[];
  orders: Order[];
  settings: SiteSettings;
  isHydrated: boolean;
  isSupabaseLive: boolean;
  refreshAdminOrders: (passcode?: string) => Promise<void>;
  // Product CRUD
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  // Orders
  createOrder: (order: Order) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  trackOrder: (orderCode: string, phone: string) => Promise<Order | null>;
  // CMS & Settings
  updateSettings: (next: SiteSettings) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveCoupon: (coupon: Coupon) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  updateShippingRate: (rate: ShippingRate) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>(
    INITIAL_SHIPPING_RATES
  );
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  const isSupabaseLive = isSupabaseConfigured();

  const refreshAdminOrders = async (passcode?: string) => {
    if (!isSupabaseLive) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const code = passcode ?? getStoredAdminPasscode();
    const { data, error } = await supabase.rpc("seen_admin_list_orders", {
      p_passcode: code,
    });
    if (!error && Array.isArray(data)) {
      setOrders(data as Order[]);
    }
  };

  useEffect(() => {
    async function hydrate() {
      if (isSupabaseLive) {
        const onAdmin =
          typeof window !== "undefined" &&
          isAdminRoute(window.location.pathname);

        // Public storefront reads from Vercel CDN-cached /api/catalog (1 DB hit/min globally)
        if (!onAdmin) {
          try {
            const res = await fetch("/api/catalog");
            if (res.ok) {
              const payload = (await res.json()) as {
                live?: boolean;
                categories?: Category[];
                products?: Product[];
                shippingRates?: ShippingRate[];
                coupons?: Coupon[];
                settings?: Partial<SiteSettings> | null;
              };
              if (payload.live) {
                if (payload.categories?.length) setCategories(payload.categories);
                if (payload.products?.length) setProducts(payload.products);
                if (payload.shippingRates?.length)
                  setShippingRates(payload.shippingRates);
                if (payload.coupons?.length) setCoupons(payload.coupons);
                if (payload.settings) {
                  setSettings({
                    ...INITIAL_SITE_SETTINGS,
                    ...payload.settings,
                  });
                }
                setIsHydrated(true);
                return;
              }
            }
          } catch {
            // Fall through to direct Supabase hydration
          }
        }

        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          try {
            const [catRes, prodRes, varRes, shipRes, cpnRes, setRes] =
              await Promise.all([
                supabase.from("seen_categories").select("*").order("sort_order"),
                supabase
                  .from("seen_products")
                  .select("*")
                  .order("created_at", { ascending: false })
                  .limit(1000),
                supabase.from("seen_product_variants").select("*").limit(5000),
                supabase.from("seen_shipping_rates").select("*"),
                supabase.from("seen_coupons").select("*"),
                supabase.from("seen_site_settings").select("*"),
              ]);

            if (catRes.data?.length) setCategories(catRes.data as Category[]);
            if (prodRes.data?.length) {
              const variants = (varRes.data || []) as Product["variants"];
              const merged = (prodRes.data as Omit<Product, "variants">[]).map(
                (p) => ({
                  ...p,
                  price_egp: Number(p.price_egp),
                  sale_price_egp:
                    p.sale_price_egp !== null ? Number(p.sale_price_egp) : null,
                  variants: variants.filter((v) => v.product_id === p.id),
                })
              );
              setProducts(merged);
            }
            if (shipRes.data?.length) {
              setShippingRates(
                shipRes.data.map((r: ShippingRate) => ({
                  ...r,
                  fee_egp: Number(r.fee_egp),
                }))
              );
            }
            if (cpnRes.data?.length) {
              setCoupons(
                cpnRes.data.map((c: Coupon) => ({
                  ...c,
                  discount_value: Number(c.discount_value),
                  min_order_egp: Number(c.min_order_egp),
                }))
              );
            }
            const mainSetting = setRes.data?.find(
              (r: { key: string }) => r.key === "main"
            );
            if (mainSetting?.value) {
              setSettings({
                ...INITIAL_SITE_SETTINGS,
                ...(mainSetting.value as Partial<SiteSettings>),
              });
            }

            // If admin session passcode is active, also hydrate live orders
            const savedPass = getStoredAdminPasscode();
            if (savedPass) {
              const { data: ordData } = await supabase.rpc(
                "seen_admin_list_orders",
                { p_passcode: savedPass }
              );
              if (Array.isArray(ordData) && ordData.length) {
                setOrders(ordData as Order[]);
              }
            }

            setIsHydrated(true);
            return;
          } catch {
            // Fall through to local seed
          }
        }
      }

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedStore>;
          if (parsed.products?.length) setProducts(parsed.products);
          if (parsed.categories?.length) setCategories(parsed.categories);
          if (parsed.coupons?.length) setCoupons(parsed.coupons);
          if (parsed.shippingRates?.length)
            setShippingRates(parsed.shippingRates);
          if (parsed.orders?.length) setOrders(parsed.orders);
          if (parsed.settings)
            setSettings({ ...INITIAL_SITE_SETTINGS, ...parsed.settings });
        }
      } catch {
        // ignore
      } finally {
        setIsHydrated(true);
      }
    }

    hydrate();
  }, [isSupabaseLive]);

  useEffect(() => {
    if (!isHydrated || isSupabaseLive) return;
    try {
      const payload: PersistedStore = {
        products,
        categories,
        coupons,
        shippingRates,
        orders,
        settings,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [
    products,
    categories,
    coupons,
    shippingRates,
    orders,
    settings,
    isHydrated,
    isSupabaseLive,
  ]);

  const saveProduct = async (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists
        ? prev.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev];
    });

    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { variants, ...productRow } = product;
        await supabase.rpc("seen_admin_upsert_product", {
          p_product: productRow,
          p_variants: variants,
          p_passcode: getStoredAdminPasscode(),
        });
      }
    }
  };

  const deleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_delete_product", {
        p_product_id: productId,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const createOrder = async (order: Order): Promise<Order> => {
    setProducts((prev) =>
      prev.map((prod) => ({
        ...prod,
        variants: prod.variants.map((v) => {
          const orderedItem = order.items.find((i) => i.variant_id === v.id);
          if (!orderedItem) return v;
          return { ...v, stock: Math.max(0, v.stock - orderedItem.quantity) };
        }),
      }))
    );

    if (order.coupon_code) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.code.toUpperCase() === order.coupon_code?.toUpperCase()
            ? { ...c, used_count: c.used_count + 1 }
            : c
        )
      );
    }

    setOrders((prev) => [order, ...prev]);

    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.rpc("seen_create_order_transaction", {
          p_id: order.id,
          p_order_code: order.order_code,
          p_customer_name: order.customer_name,
          p_customer_phone: order.customer_phone,
          p_customer_email: order.customer_email || null,
          p_governorate_code: order.governorate_code,
          p_governorate_name: order.governorate_name,
          p_city_area: order.city_area,
          p_street_address: order.street_address,
          p_notes: order.notes || null,
          p_payment_method: order.payment_method,
          p_payment_receipt_url: order.payment_receipt_url || null,
          p_subtotal_egp: order.subtotal_egp,
          p_shipping_egp: order.shipping_egp,
          p_discount_egp: order.discount_egp,
          p_coupon_code: order.coupon_code || null,
          p_total_egp: order.total_egp,
          p_items: order.items,
        });
      }
    }

    return order;
  };

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    if (newStatus === "cancelled" && target.stock_deducted) {
      setProducts((prev) =>
        prev.map((prod) => ({
          ...prod,
          variants: prod.variants.map((v) => {
            const item = target.items.find((i) => i.variant_id === v.id);
            return item ? { ...v, stock: v.stock + item.quantity } : v;
          }),
        }))
      );
    } else if (newStatus !== "cancelled" && !target.stock_deducted) {
      setProducts((prev) =>
        prev.map((prod) => ({
          ...prod,
          variants: prod.variants.map((v) => {
            const item = target.items.find((i) => i.variant_id === v.id);
            return item
              ? { ...v, stock: Math.max(0, v.stock - item.quantity) }
              : v;
          }),
        }))
      );
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: newStatus,
              stock_deducted: newStatus !== "cancelled",
            }
          : o
      )
    );

    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_update_order_status", {
        p_order_id: orderId,
        p_new_status: newStatus,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const trackOrder = async (
    orderCode: string,
    phone: string
  ): Promise<Order | null> => {
    const cleanCode = orderCode.trim().toUpperCase();
    const cleanPhone = normalizeEgyptianPhone(phone);

    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase.rpc("seen_track_customer_order", {
          p_order_code: cleanCode,
          p_phone: cleanPhone,
        });
        if (!error) return (data as Order) || null;
      }
    }

    const match = orders.find(
      (o) =>
        o.order_code.toUpperCase() === cleanCode &&
        normalizeEgyptianPhone(o.customer_phone).slice(-10) ===
          cleanPhone.slice(-10)
    );
    return match || null;
  };

  const updateSettings = async (next: SiteSettings) => {
    setSettings(next);
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_save_settings", {
        p_settings: next,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const saveCategory = async (category: Category) => {
    setCategories((prev) => {
      const exists = prev.some((c) => c.id === category.id);
      return exists
        ? prev.map((c) => (c.id === category.id ? category : c))
        : [...prev, category];
    });
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_upsert_category", {
        p_cat: category,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const deleteCategory = async (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_delete_category", {
        p_id: categoryId,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const saveCoupon = async (coupon: Coupon) => {
    setCoupons((prev) => {
      const exists = prev.some((c) => c.id === coupon.id);
      return exists
        ? prev.map((c) => (c.id === coupon.id ? coupon : c))
        : [coupon, ...prev];
    });
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_upsert_coupon", {
        p_coupon: coupon,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const deleteCoupon = async (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_delete_coupon", {
        p_id: couponId,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  const updateShippingRate = async (rate: ShippingRate) => {
    setShippingRates((prev) =>
      prev.map((r) => (r.id === rate.id ? rate : r))
    );
    if (isSupabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.rpc("seen_admin_update_shipping_rate", {
        p_rate: rate,
        p_passcode: getStoredAdminPasscode(),
      });
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        coupons,
        shippingRates,
        orders,
        settings,
        isHydrated,
        isSupabaseLive,
        refreshAdminOrders,
        saveProduct,
        deleteProduct,
        createOrder,
        updateOrderStatus,
        trackOrder,
        updateSettings,
        saveCategory,
        deleteCategory,
        saveCoupon,
        deleteCoupon,
        updateShippingRate,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
