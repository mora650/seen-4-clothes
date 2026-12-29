import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale, Order } from "@/types/store";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEGP(amount: number, locale: Locale = "en"): string {
  const formatted = Math.round(amount).toLocaleString("en-EG");
  return locale === "ar" ? `${formatted} ج.م` : `EGP ${formatted}`;
}

export function normalizeEgyptianPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function isValidEgyptianPhone(input: string): boolean {
  const normalized = normalizeEgyptianPhone(input);
  return /^01[0125][0-9]{8}$/.test(normalized);
}

/**
 * Converts an Egyptian local number (01xxxxxxxxx) or international number
 * (+201xxxxxxxxx / 201xxxxxxxxx / foreign country code) into clean digits for wa.me.
 */
export function toWhatsAppIntlPhone(
  input: string,
  fallback = "201113620712"
): string {
  const digits = (input || "").replace(/\D/g, "");
  if (!digits) return fallback;
  if (/^01[0125]\d{8}$/.test(digits)) {
    return `2${digits}`;
  }
  return digits;
}

export function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SEEN-${num}`;
}

export function buildWhatsAppOrderUrl(
  order: Order,
  receiverWhatsApp: string,
  locale: Locale = "en"
): string {
  const cleanReceiver = toWhatsAppIntlPhone(receiverWhatsApp);
  const siteBase = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://seen-4-clothes.vercel.app"
  ).replace(/\/+$/, "");

  const itemsText = order.items
    .map((i) => {
      const line = `• ${i.product_name} (${i.size} / ${i.color_name}) x${i.quantity} — ${formatEGP(
        i.unit_price_egp * i.quantity,
        locale
      )}`;
      if (i.image_url && !i.image_url.startsWith("data:")) {
        const photoUrl = i.image_url.startsWith("http")
          ? i.image_url
          : `${siteBase}${i.image_url.startsWith("/") ? "" : "/"}${i.image_url}`;
        return `${line}\n  Photo: ${photoUrl}`;
      }
      return line;
    })
    .join("\n");

  const paymentLabel =
    order.payment_method === "cod"
      ? "Cash on Delivery (COD)"
      : order.payment_method === "instapay"
        ? "InstaPay"
        : "Vodafone Cash";

  const lines = [
    `NEW ORDER — SEEN 4 CLOTHES (@seenfor.eg)`,
    `Order Code: ${order.order_code}`,
    `Status: ${order.status === "pending" ? "PENDING REVIEW" : order.status.toUpperCase()}`,
    ``,
    `BUYER INFORMATION:`,
    `Name: ${order.customer_name}`,
    `Mobile: ${order.customer_phone}`,
    ...(order.customer_email ? [`Email: ${order.customer_email}`] : []),
    `Governorate: ${order.governorate_name} — ${order.city_area}`,
    `Street Address: ${order.street_address}`,
    ...(order.notes ? [`Delivery Notes: ${order.notes}`] : []),
    ``,
    `ORDER ITEMS:`,
    itemsText,
    ``,
    `PAYMENT & TOTALS:`,
    `Method: ${paymentLabel}`,
    `Subtotal: ${formatEGP(order.subtotal_egp, "en")}`,
    ...(order.discount_egp > 0
      ? [
          `Discount${order.coupon_code ? ` (${order.coupon_code})` : ""}: -${formatEGP(order.discount_egp, "en")}`,
        ]
      : []),
    `Shipping: ${order.shipping_egp === 0 ? "FREE" : formatEGP(order.shipping_egp, "en")}`,
    `TOTAL DUE: ${formatEGP(order.total_egp, "en")}`,
    ...(order.payment_receipt_url
      ? [``, `Payment Receipt Screenshot: ${order.payment_receipt_url}`]
      : []),
  ];

  return `https://wa.me/${cleanReceiver}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildCustomerTrackUrl(order: Pick<Order, "order_code" | "customer_phone">): string {
  const siteBase = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://seen-4-clothes.vercel.app"
  ).replace(/\/+$/, "");
  return `${siteBase}/track?code=${encodeURIComponent(order.order_code)}&phone=${encodeURIComponent(order.customer_phone)}`;
}

export function buildCustomerFollowUpWhatsApp(order: Order): string {
  const intlPhone = toWhatsAppIntlPhone(order.customer_phone);
  const trackUrl = buildCustomerTrackUrl(order);

  let message: string;
  if (order.status === "confirmed") {
    message = `Hello ${order.customer_name},\nGreat news from SEEN 4 clothes (@seenfor.eg)! Your order ${order.order_code} has been APPROVED & is being prepared.\nDelivery to: ${order.governorate_name} (${order.city_area})\nTotal: ${formatEGP(order.total_egp, "en")}\n\nTrack your order live:\n${trackUrl}`;
  } else if (order.status === "shipped") {
    message = `Hello ${order.customer_name},\nYour SEEN 4 clothes (@seenfor.eg) order ${order.order_code} is now SHIPPED & OUT FOR DELIVERY to ${order.governorate_name} (${order.city_area}).\nTotal Due: ${formatEGP(order.total_egp, "en")}\n\nTrack your order live:\n${trackUrl}`;
  } else if (order.status === "delivered") {
    message = `Hello ${order.customer_name},\nYour SEEN 4 clothes (@seenfor.eg) order ${order.order_code} has been marked DELIVERED. Thank you for wearing SEEN!\n\nOrder summary:\n${trackUrl}`;
  } else if (order.status === "cancelled") {
    message = `Hello ${order.customer_name},\nThis is SEEN 4 clothes (@seenfor.eg) regarding order ${order.order_code}. Your order has been CANCELLED. Reply here if you need any assistance or would like to place a new order.`;
  } else {
    message = `Hello ${order.customer_name},\nThis is SEEN 4 clothes (@seenfor.eg) regarding your order ${order.order_code}.\nCurrent Status: PENDING REVIEW\nTotal: ${formatEGP(order.total_egp, "en")}\n\nTrack your order live:\n${trackUrl}`;
  }

  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}
