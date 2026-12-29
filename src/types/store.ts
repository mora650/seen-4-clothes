export type Locale = "en" | "ar";

export type SizeOption = "S" | "M" | "L" | "XL" | "XXL";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "instapay" | "vodafone_cash";

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: SizeOption;
  color_name: string;
  color_hex: string;
  stock: number;
  sku_variant: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  category_id: string;
  price_egp: number;
  sale_price_egp: number | null;
  images: string[];
  is_featured: boolean;
  is_new_drop: boolean;
  is_active: boolean;
  fabric_care: string;
  fit_type: string;
  variants: ProductVariant[];
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_egp: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
}

export interface ShippingRate {
  id: string;
  governorate_code: string;
  governorate_en: string;
  governorate_ar: string;
  fee_egp: number;
  estimated_days: string;
  is_active: boolean;
}

export interface OrderItem {
  id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  size: SizeOption;
  color_name: string;
  unit_price_egp: number;
  quantity: number;
  image_url: string;
}

export interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  governorate_code: string;
  governorate_name: string;
  city_area: string;
  street_address: string;
  notes?: string;
  payment_method: PaymentMethod;
  payment_receipt_url?: string;
  subtotal_egp: number;
  shipping_egp: number;
  discount_egp: number;
  coupon_code?: string;
  total_egp: number;
  status: OrderStatus;
  stock_deducted: boolean;
  items: OrderItem[];
  created_at: string;
}

export interface SiteSettings {
  announcement_en: string;
  announcement_ar: string;
  hero_badge: string;
  hero_headline_en: string;
  hero_headline_ar: string;
  hero_subheadline_en: string;
  hero_subheadline_ar: string;
  hero_cta_en: string;
  hero_cta_ar: string;
  free_shipping_threshold_egp: number;
  whatsapp_number: string;
  order_receiver_whatsapp?: string;
  auto_open_order_whatsapp?: boolean;
  instapay_handle: string;
  vodafone_cash_number: string;
  instagram_handle: string;
  cloudinary_cloud_name?: string;
  cloudinary_upload_preset?: string;
}

export interface LookbookHotspot {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  product_slug: string;
  label_en: string;
  label_ar: string;
}

export interface LookbookSlide {
  id: string;
  title_en: string;
  title_ar: string;
  subtitle_en: string;
  subtitle_ar: string;
  image_url: string;
  hotspots: LookbookHotspot[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name_en: string;
  name_ar: string;
  size: SizeOption;
  color_name: string;
  color_hex: string;
  unit_price_egp: number;
  quantity: number;
  max_stock: number;
  image_url: string;
}
