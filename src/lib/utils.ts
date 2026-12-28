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

export function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SEEN-${num}`;
}

export function buildWhatsAppOrderUrl(
  order: Order,
  brandWhatsApp: string,
  locale: Locale = "en"
): string {
  const cleanBrand = brandWhatsApp.replace(/\D/g, "") || "201000000000";
  const itemsText = order.items
    .map(
      (i) =>
        `• ${i.product_name} (${i.size} / ${i.color_name}) x${i.quantity} — ${formatEGP(
          i.unit_price_egp * i.quantity,
          locale
        )}`
    )
    .join("\n");

  const paymentLabel =
    order.payment_method === "cod"
      ? "Cash on Delivery"
      : order.payment_method === "instapay"
        ? "InstaPay"
        : "Vodafone Cash";

  const message =
    locale === "ar"
      ? `أهلاً SEEN Men's Wear (@seenfor.eg) 🖤\nتأكيد طلب رقم: ${order.order_code}\nالاسم: ${order.customer_name}\nالموبايل: ${order.customer_phone}\nالمحافظة: ${order.governorate_name} - ${order.city_area}\nالعنوان: ${order.street_address}\nالدفع: ${paymentLabel}\n\nالمنتجات:\n${itemsText}\n\nالإجمالي: ${formatEGP(order.total_egp, "ar")}`
      : `Hello SEEN Men's Wear (@seenfor.eg) 🖤\nOrder Confirmation: ${order.order_code}\nName: ${order.customer_name}\nPhone: ${order.customer_phone}\nLocation: ${order.governorate_name} - ${order.city_area}\nAddress: ${order.street_address}\nPayment: ${paymentLabel}\n\nItems:\n${itemsText}\n\nTotal: ${formatEGP(order.total_egp, "en")}`;

  return `https://wa.me/${cleanBrand}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerFollowUpWhatsApp(order: Order): string {
  const normalized = normalizeEgyptianPhone(order.customer_phone);
  const intlPhone = normalized.startsWith("0") ? `2${normalized}` : normalized;
  const message = `أهلاً أ/ ${order.customer_name} 🖤\nبنتواصل معاك من براند SEEN Men's Wear (@seenfor.eg) بخصوص طلبك رقم ${order.order_code}.\nحالة الطلب الحالية: ${order.status.toUpperCase()}\nالإجمالي: ${formatEGP(order.total_egp, "ar")}`;
  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}
