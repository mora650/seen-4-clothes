"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { CartItem, Coupon } from "@/types/store";
import { useStore } from "@/context/StoreContext";

const CART_STORAGE_KEY = "seenfor_eg_cart_v1";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  itemCount: number;
  subtotalEgp: number;
  discountEgp: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { coupons, settings } = useStore();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId
            ? {
                ...i,
                quantity: Math.min(i.max_stock, i.quantity + item.quantity),
              }
            : i
        );
      }
      return [...prev, item];
    });
    setIsOpen(true);
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.min(i.max_stock, quantity) }
          : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const subtotalEgp = items.reduce(
    (sum, i) => sum + i.unit_price_egp * i.quantity,
    0
  );

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const discountEgp = appliedCoupon
    ? appliedCoupon.discount_type === "percentage"
      ? Math.round((subtotalEgp * appliedCoupon.discount_value) / 100)
      : Math.min(subtotalEgp, appliedCoupon.discount_value)
    : 0;

  const threshold = settings.free_shipping_threshold_egp || 2500;
  const freeShippingRemaining = Math.max(0, threshold - subtotalEgp);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalEgp / threshold) * 100)
  );

  const applyCouponCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const match = coupons.find(
      (c) => c.is_active && c.code.toUpperCase() === clean
    );
    if (!match) {
      return { ok: false, message: "Invalid or expired promo code." };
    }
    if (subtotalEgp < match.min_order_egp) {
      return {
        ok: false,
        message: `Minimum order of EGP ${match.min_order_egp} required.`,
      };
    }
    if (match.max_uses && match.used_count >= match.max_uses) {
      return { ok: false, message: "This promo code has reached its usage limit." };
    }
    setAppliedCoupon(match);
    return { ok: true, message: `Promo ${match.code} applied!` };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        itemCount,
        subtotalEgp,
        discountEgp,
        freeShippingRemaining,
        freeShippingProgress,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
