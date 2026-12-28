import type {
  Category,
  Coupon,
  LookbookSlide,
  Order,
  Product,
  ProductVariant,
  ShippingRate,
  SiteSettings,
  SizeOption,
} from "@/types/store";

export interface StoreBranch {
  id: string;
  name_en: string;
  name_ar: string;
  address_en: string;
  address_ar: string;
  maps_url: string;
}

export const SEEN_BRANCHES: StoreBranch[] = [
  {
    id: "branch-heliopolis",
    name_en: "Heliopolis — Safir Sq.",
    name_ar: "فرع مصر الجديدة — ميدان سفير",
    address_en: "7 Hassan El-Attar St., Safir Square, Heliopolis (next to Al-Aelat Juices)",
    address_ar: "٧ ش حسن العطار، ميدان سفير، مصر الجديدة، بجوار عصاير العائلات",
    maps_url: "https://maps.app.goo.gl/d7nreD3cKnT83zgd8?g_st=aw",
  },
  {
    id: "branch-mohandessin",
    name_en: "Mohandessin — Ahmed Orabi",
    name_ar: "فرع المهندسين — أحمد عرابي",
    address_en: "8 Petroleum Buildings, off Ahmed Orabi St., Mohandessin (next to Osmano Cafe)",
    address_ar: "٨ عمارات البترول، متفرع من أحمد عرابي، المهندسين، بجوار قهوة عثمانو",
    maps_url: "https://maps.app.goo.gl/d7nreD3cKnT83zgd8?g_st=aw",
  },
  {
    id: "branch-shubra",
    name_en: "Shubra — El-Maqsy St.",
    name_ar: "فرع شبرا — شارع المقسي",
    address_en: "76 El-Maqsy St., in front of Health Unit, off Shubra St.",
    address_ar: "٧٦ ش المقسي، أمام الوحدة الصحية، متفرع من شارع شبرا",
    maps_url: "https://maps.app.goo.gl/d7nreD3cKnT83zgd8?g_st=aw",
  },
  {
    id: "branch-zayed",
    name_en: "Sheikh Zayed — Al-Moez Mall",
    name_ar: "فرع الشيخ زايد — مول المعز",
    address_en: "D1 Al-Moez Mall, next to Rawdat Zayed, Sheikh Zayed",
    address_ar: "D1 مول المعز، بجوار روضة زايد، الشيخ زايد",
    maps_url: "https://maps.app.goo.gl/d7nreD3cKnT83zgd8?g_st=aw",
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  announcement_en:
    "SEEN 4 CLOTHES // 4 BRANCHES IN CAIRO & GIZA — FAST DELIVERY INSIDE CAIRO & GIZA • CALL 01113620712",
  announcement_ar:
    "SEEN 4 CLOTHES // 4 فروع في مصر الجديدة • المهندسين • شبرا • الشيخ زايد — التوصيل داخل القاهرة والجيزة • 01113620712",
  hero_badge: "SEEN 4 CLOTHES // 70.3K COMMUNITY",
  hero_headline_en: "DRIP IN EVERY FIT.",
  hero_headline_ar: "أقوى ستريت وير في مصر.",
  hero_subheadline_en:
    "Curated luxury men's streetwear across 4 Cairo & Giza showrooms — Heliopolis, Mohandessin, Shubra & Sheikh Zayed. Same-day & express Cairo/Giza delivery.",
  hero_subheadline_ar:
    "أحدث تشكيلات الستريت وير الرجالي الفاخرة في 4 فروع بالقاهرة والجيزة (مصر الجديدة، المهندسين، شبرا، والشيخ زايد) مع توصيل سريع.",
  hero_cta_en: "SHOP NEW ARRIVALS",
  hero_cta_ar: "تسوّق أحدث التشكيلة",
  free_shipping_threshold_egp: 2500,
  whatsapp_number: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201113620712",
  instapay_handle:
    process.env.NEXT_PUBLIC_INSTAPAY_HANDLE || "seenfor.eg@instapay",
  vodafone_cash_number:
    process.env.NEXT_PUBLIC_VODAFONE_CASH || "01113620712",
  instagram_handle: "seenfor.eg",
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: "cat-sets",
    slug: "sets",
    name_en: "Tracksuit Sets",
    name_ar: "أطقم تراك سوت",
    description_en: "Tech Fleece & Heavyweight Graphic Co-Ord Tracksuits",
    description_ar: "أطقم تك فليس وتراك سوت قطن ثقيل متناسقة",
    image_url: "/products/DdopLscDD_a.webp",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "cat-hoodies",
    slug: "hoodies",
    name_en: "Hoodies",
    name_ar: "هوديز",
    description_en: "Essentials & Heavyweight Boxy Streetwear Hoodies",
    description_ar: "هوديز أوفرسايز ثقيلة بألوان أساسية",
    image_url: "/products/Dhaj8s2I9Da.webp",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "cat-sweatshirts",
    slug: "sweatshirts",
    name_en: "Sweatshirts & Knits",
    name_ar: "سويت شيرت وبلوفرات",
    description_en: "Graphic Crewnecks, Embroidered Bear Knits & Brushed Pullovers",
    description_ar: "سويت شيرتات جرافيك وبلوفرات تريكو فاخرة",
    image_url: "/products/Dhfq4TDir7X.webp",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "cat-outerwear",
    slug: "outerwear",
    name_en: "Outerwear",
    name_ar: "جاكيتات وبومبر",
    description_en: "Embossed Matte Bombers & Luxury Streetwear Jackets",
    description_ar: "جاكيتات بومبر مطفية بتفاصيل فاخرة",
    image_url: "/products/DhVaAkwpfY7.webp",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "cat-pants",
    slug: "pants",
    name_en: "Pants & Denim",
    name_ar: "بنطلونات وجينز",
    description_en: "Vintage Washed Stacked & Flared Streetwear Denim",
    description_ar: "جينز فينتاج وايد ليج وستاكد بأجود الخامات",
    image_url: "/products/DhQ428dklpQ.webp",
    sort_order: 5,
    is_active: true,
  },
];

function buildVariants(
  productId: string,
  skuPrefix: string,
  colors: { name: string; hex: string }[],
  stocks: Record<SizeOption, number>
): ProductVariant[] {
  const sizes: SizeOption[] = ["S", "M", "L", "XL", "XXL"];
  const list: ProductVariant[] = [];
  for (const color of colors) {
    for (const size of sizes) {
      list.push({
        id: `${productId}-${color.name.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`,
        product_id: productId,
        size,
        color_name: color.name,
        color_hex: color.hex,
        stock: stocks[size],
        sku_variant: `${skuPrefix}-${color.name.slice(0, 3).toUpperCase()}-${size}`,
      });
    }
  }
  return list;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-ch-crewneck",
    slug: "chrome-horseshoe-graphic-crewneck",
    sku: "SEEN-SW-001",
    name_en: "Chrome Horseshoe Graphic Crewneck",
    name_ar: "سويت شيرت كروم جرافيك",
    description_en:
      "Heavyweight brushed fleece crewneck sweatshirt featuring bold back horseshoe graphic print and chest crest. Available across all 4 SEEN 4 clothes branches in White, Black & Crimson Red.",
    description_ar:
      "سويت شيرت قطن ثقيل مبطن بطباعة جرافيك بارزة على الظهر والصدر. متاح في كل فروع SEEN 4 clothes باللون الأبيض والأسود والأحمر.",
    category_id: "cat-sweatshirts",
    price_egp: 1150,
    sale_price_egp: 950,
    images: ["/products/Dhfq4TDir7X.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "Heavyweight Egyptian Brushed Fleece — Cold wash inside out.",
    fit_type: "Relaxed Streetwear Fit",
    variants: buildVariants(
      "prod-ch-crewneck",
      "SW001",
      [
        { name: "Pure White", hex: "#F3F4F6" },
        { name: "Obsidian Black", hex: "#0E0F12" },
        { name: "Crimson Red", hex: "#D1163A" },
      ],
      { S: 5, M: 10, L: 9, XL: 6, XXL: 3 }
    ),
    created_at: "2026-12-28T14:00:00Z",
  },
  {
    id: "prod-sup-tracksuit",
    slug: "supreme-heavyweight-fleece-tracksuit",
    sku: "SEEN-ST-002",
    name_en: "Supreme × Swoosh Heavyweight Tracksuit",
    name_ar: "طقم تراك سوت رمادي ثقيل",
    description_en:
      "Complete 2-piece heavyweight heather grey fleece crewneck & matching jogger tracksuit with bold oversized side typography. Fresh drop from our Cairo showrooms.",
    description_ar:
      "طقم كامل قطعتين (سويت شيرت + بنطلون) قطن ثقيل رمادي ميلانج بطباعة جانبية مميزة. متاح الآن في فروع SEEN 4 clothes.",
    category_id: "cat-sets",
    price_egp: 1950,
    sale_price_egp: 1750,
    images: ["/products/DhdKrlmpe8O.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "100% Heavyweight Fleece Cotton — Machine wash cold.",
    fit_type: "Oversized Co-Ord Fit",
    variants: buildVariants(
      "prod-sup-tracksuit",
      "ST002",
      [{ name: "Heather Grey", hex: "#C6C9CE" }],
      { S: 4, M: 8, L: 7, XL: 5, XXL: 2 }
    ),
    created_at: "2026-12-27T14:00:00Z",
  },
  {
    id: "prod-essentials-hoodie",
    slug: "essentials-heavyweight-boxy-hoodie",
    sku: "SEEN-HD-003",
    name_en: "Essentials Fear of God Heavyweight Hoodie",
    name_ar: "هودي إسينشالز أوفرسايز ثقيل",
    description_en:
      "Signature structured double-hood heavyweight fleece pullover with matte raised back lettering & minimalist chest mark. Stocked in Obsidian Black, Ash Grey & Pure White.",
    description_ar:
      "هودي إسينشالز بقطن ثقيل وقصة بوكسي أوفرسايز مع طباعة بارزة مطفية على الظهر والصدر. متوفر بالأسود والرمادي والأبيض.",
    category_id: "cat-hoodies",
    price_egp: 1350,
    sale_price_egp: 1150,
    images: ["/products/Dhaj8s2I9Da.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "450 GSM Brushed Cotton Fleece — Cold wash inside out.",
    fit_type: "Boxy Oversized Fit",
    variants: buildVariants(
      "prod-essentials-hoodie",
      "HD003",
      [
        { name: "Obsidian Black", hex: "#0B0B0E" },
        { name: "Ash Grey", hex: "#D2D5DC" },
        { name: "Pure White", hex: "#F7F7F8" },
      ],
      { S: 6, M: 12, L: 11, XL: 7, XXL: 3 }
    ),
    created_at: "2026-12-26T14:00:00Z",
  },
  {
    id: "prod-brushed-knit",
    slug: "brushed-mohair-feel-knit-pullover",
    sku: "SEEN-KN-004",
    name_en: "Brushed Knit Winter Pullover",
    name_ar: "بلوفر تريكو شتوي فاخر",
    description_en:
      "Textured brushed winter knit crewneck sweater with contrast dark ribbed collar. Ultra-soft warmth in rich Burgundy Wine & Deep Forest Green.",
    description_ar:
      "بلوفر تريكو شتوي بخامة ناعمة دافئة وياقة سوداء متباينة. متوفر باللون النبيتي والأخضر الزمردي الغامق.",
    category_id: "cat-sweatshirts",
    price_egp: 1050,
    sale_price_egp: null,
    images: ["/products/DhYVri8I-hJ.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "Premium Brushed Winter Knit Blend — Hand wash or gentle cycle.",
    fit_type: "Relaxed Winter Fit",
    variants: buildVariants(
      "prod-brushed-knit",
      "KN004",
      [
        { name: "Burgundy Wine", hex: "#5A192A" },
        { name: "Forest Green", hex: "#1F3B2C" },
      ],
      { S: 5, M: 8, L: 8, XL: 4, XXL: 2 }
    ),
    created_at: "2026-12-25T16:00:00Z",
  },
  {
    id: "prod-twotone-tech-set",
    slug: "two-tone-tech-fleece-tracksuit-set",
    sku: "SEEN-ST-005",
    name_en: "Two-Tone Tech Fleece Zip Tracksuit",
    name_ar: "طقم تك فليس أسود × رمادي",
    description_en:
      "Iconic paneled Black & Heather Grey Tech Fleece full-zip hoodie paired with matching tapered fleece joggers. Engineered for sharp urban comfort.",
    description_ar:
      "طقم تك فليس سحاب كامل بلونين متناسقين (أسود × رمادي) مع بنطلون سويت بانتس متطابق لإطلالة عصرية.",
    category_id: "cat-sets",
    price_egp: 2100,
    sale_price_egp: 1850,
    images: ["/products/DhXqYWSHXBk.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "Double-Faced Spacer Tech Fleece — Cold wash zipped up.",
    fit_type: "Athletic Tailored Fit",
    variants: buildVariants(
      "prod-twotone-tech-set",
      "ST005",
      [{ name: "Black / Heather Grey", hex: "#202227" }],
      { S: 3, M: 7, L: 9, XL: 5, XXL: 2 }
    ),
    created_at: "2026-12-25T10:00:00Z",
  },
  {
    id: "prod-balmain-bomber",
    slug: "balmain-paris-embossed-matte-bomber",
    sku: "SEEN-OW-006",
    name_en: "Balmain Paris Embossed Matte Bomber",
    name_ar: "جاكيت بومبر بالمان أسود مطفي",
    description_en:
      "Luxury obsidian matte bomber jacket featuring tonal embossed back crest, custom metallic snap buttons, and structured ribbed cuffs.",
    description_ar:
      "جاكيت بومبر أسود مطفي فاخر بشعار بارز على الظهر وأزرار معدنية مصقولة. متوفر في فروع SEEN 4 clothes.",
    category_id: "cat-outerwear",
    price_egp: 2450,
    sale_price_egp: 2150,
    images: ["/products/DhVaAkwpfY7.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "Matte Luxury Shell with Quilted Lining — Dry clean only.",
    fit_type: "Structured Bomber Fit",
    variants: buildVariants(
      "prod-balmain-bomber",
      "OW006",
      [{ name: "Obsidian Matte", hex: "#0E1014" }],
      { S: 2, M: 5, L: 6, XL: 3, XXL: 1 }
    ),
    created_at: "2026-12-24T14:00:00Z",
  },
  {
    id: "prod-polo-bear-knit",
    slug: "polo-bear-1979-embroidered-knit-sweater",
    sku: "SEEN-KN-007",
    name_en: "Polo Bear 1979 Embroidered Knit Sweater",
    name_ar: "بلوفر بولو بير 1979 مطرز",
    description_en:
      "Fine-gauge winter cotton knit crewneck sweater featuring detailed 1979 Polo Bear chest embroidery. Available in Cream Off-White & Deep Navy.",
    description_ar:
      "بلوفر تريكو قطن ناعم بتطريز بولو بير 1979 الدقيق على الصدر. متاح باللون الكريمي الأوف وايت والكحلي الغامق.",
    category_id: "cat-sweatshirts",
    price_egp: 1250,
    sale_price_egp: 1090,
    images: ["/products/DhS4ZlLFcVE.webp"],
    is_featured: true,
    is_new_drop: false,
    is_active: true,
    fabric_care: "100% Fine-Gauge Cotton Knit — Gentle cold wash.",
    fit_type: "Classic Smart-Street Fit",
    variants: buildVariants(
      "prod-polo-bear-knit",
      "KN007",
      [
        { name: "Cream Off-White", hex: "#EFECE3" },
        { name: "Deep Navy", hex: "#111A30" },
      ],
      { S: 4, M: 9, L: 8, XL: 5, XXL: 2 }
    ),
    created_at: "2026-12-23T14:00:00Z",
  },
  {
    id: "prod-vintage-stacked-denim",
    slug: "vintage-washed-stacked-flared-denim",
    sku: "SEEN-PT-008",
    name_en: "Vintage Washed Stacked Flared Denim",
    name_ar: "جينز فينتاج ستاكد غسيل ثلجي",
    description_en:
      "Heavyweight vintage ice-wash denim with whisker fading, paneled stacked flare leg opening, and signature streetwear drape over chunky sneakers.",
    description_ar:
      "بنطلون جينز فينتاج ثقيل بغسيل ثلجي وقصة ستاكد واسعة من الأسفل لإطلالة ستريت وير متكاملة.",
    category_id: "cat-pants",
    price_egp: 1290,
    sale_price_egp: 1150,
    images: ["/products/DhQ428dklpQ.webp"],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "100% Heavyweight Washed Denim — Cold wash inside out.",
    fit_type: "Stacked Straight-Flare Fit",
    variants: buildVariants(
      "prod-vintage-stacked-denim",
      "PT008",
      [{ name: "Ice Vintage Blue", hex: "#96AAB8" }],
      { S: 5, M: 9, L: 8, XL: 4, XXL: 2 }
    ),
    created_at: "2026-12-22T14:00:00Z",
  },
  {
    id: "prod-obsidian-tech-set",
    slug: "obsidian-black-tech-fleece-tracksuit",
    sku: "SEEN-ST-009",
    name_en: "All-Black Tech Fleece Full-Zip Set",
    name_ar: "طقم تك فليس أسود كامل",
    description_en:
      "Stealth monochrome triple-black Tech Fleece full-zip top and matching tapered joggers. Our #1 bestseller across Heliopolis, Mohandessin, Shubra & Sheikh Zayed.",
    description_ar:
      "طقم تك فليس أسود مونوكروم بالكامل (سحاب كامل + بنطلون) — الأكثر مبيعاً في فروع مصر الجديدة والمهندسين وشبرا والشيخ زايد.",
    category_id: "cat-sets",
    price_egp: 2100,
    sale_price_egp: 1850,
    images: ["/products/DdopLscDD_a.webp"],
    is_featured: true,
    is_new_drop: false,
    is_active: true,
    fabric_care: "Double-Faced Spacer Tech Fleece — Cold wash.",
    fit_type: "Athletic Streetwear Fit",
    variants: buildVariants(
      "prod-obsidian-tech-set",
      "ST009",
      [{ name: "Triple Black", hex: "#0B0B0D" }],
      { S: 5, M: 10, L: 12, XL: 6, XXL: 3 }
    ),
    created_at: "2026-12-20T14:00:00Z",
  },
];

export const INITIAL_LOOKBOOK: LookbookSlide[] = [
  {
    id: "look-01",
    title_en: "SHOWROOM 01 // ESSENTIALS WINTER DROP",
    title_ar: "فرع SEEN 01 // تشكيلة هوديز إسينشالز",
    subtitle_en:
      "Heavyweight Essentials Hoodies in Obsidian Black, Ash Grey & Pure White — available in all 4 branches.",
    subtitle_ar:
      "هوديز إسينشالز الثقيلة بالأسود والرمادي والأبيض — متاحة في جميع فروعنا الأربعة.",
    image_url: "/products/Dhaj8s2I9Da.webp",
    hotspots: [
      {
        id: "hs-1",
        x: 44,
        y: 52,
        product_slug: "essentials-heavyweight-boxy-hoodie",
        label_en: "Essentials Heavyweight Hoodie",
        label_ar: "هودي إسينشالز ثقيل",
      },
    ],
  },
  {
    id: "look-02",
    title_en: "SHOWROOM 02 // BALMAIN MATTE OUTERWEAR",
    title_ar: "فرع SEEN 02 // جاكيتات بومبر فاخرة",
    subtitle_en:
      "Embossed matte black bomber outerwear paired with our Vintage Stacked Flared Denim.",
    subtitle_ar:
      "جاكيت بومبر أسود مطفي بشعار بارز مع جينز فينتاج ستاكد.",
    image_url: "/products/DhVaAkwpfY7.webp",
    hotspots: [
      {
        id: "hs-2",
        x: 50,
        y: 58,
        product_slug: "balmain-paris-embossed-matte-bomber",
        label_en: "Balmain Embossed Bomber",
        label_ar: "جاكيت بومبر بالمان",
      },
    ],
  },
  {
    id: "look-03",
    title_en: "SHOWROOM 03 // STACKED DENIM FIT",
    title_ar: "فرع SEEN 03 // جينز ستاكد فينتاج",
    subtitle_en:
      "Vintage ice-wash stacked denim engineered to sit clean over chunky streetwear sneakers.",
    subtitle_ar:
      "جينز فينتاج ستاكد غسيل ثلجي بقصة عصرية مثالية مع السنيكرز.",
    image_url: "/products/DhQ428dklpQ.webp",
    hotspots: [
      {
        id: "hs-3",
        x: 52,
        y: 54,
        product_slug: "vintage-washed-stacked-flared-denim",
        label_en: "Vintage Stacked Denim",
        label_ar: "جينز فينتاج ستاكد",
      },
    ],
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: "cpn-seen10",
    code: "SEEN10",
    discount_type: "percentage",
    discount_value: 10,
    min_order_egp: 500,
    max_uses: 500,
    used_count: 42,
    expires_at: null,
    is_active: true,
  },
  {
    id: "cpn-drop200",
    code: "DROP200",
    discount_type: "fixed",
    discount_value: 200,
    min_order_egp: 1500,
    max_uses: 200,
    used_count: 19,
    expires_at: null,
    is_active: true,
  },
];

export const INITIAL_SHIPPING_RATES: ShippingRate[] = [
  { id: "gov-cai", governorate_code: "CAI", governorate_en: "Cairo (Active Delivery)", governorate_ar: "القاهرة (توصيل متاح)", fee_egp: 65, estimated_days: "1-2 Days", is_active: true },
  { id: "gov-giz", governorate_code: "GIZ", governorate_en: "Giza (Active Delivery)", governorate_ar: "الجيزة (توصيل متاح)", fee_egp: 65, estimated_days: "1-2 Days", is_active: true },
  { id: "gov-alx", governorate_code: "ALX", governorate_en: "Alexandria", governorate_ar: "الإسكندرية", fee_egp: 75, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-qal", governorate_code: "QAL", governorate_en: "Qalyubia", governorate_ar: "القليوبية", fee_egp: 70, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-shk", governorate_code: "SHK", governorate_en: "Sharkia", governorate_ar: "الشرقية", fee_egp: 75, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-dkh", governorate_code: "DKH", governorate_en: "Dakahlia", governorate_ar: "الدقهلية", fee_egp: 75, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-ghr", governorate_code: "GHR", governorate_en: "Gharbia", governorate_ar: "الغربية", fee_egp: 75, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-mnf", governorate_code: "MNF", governorate_en: "Menofia", governorate_ar: "المنوفية", fee_egp: 75, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-bhr", governorate_code: "BHR", governorate_en: "Beheira", governorate_ar: "البحيرة", fee_egp: 80, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-kfs", governorate_code: "KFS", governorate_en: "Kafr El Sheikh", governorate_ar: "كفر الشيخ", fee_egp: 80, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-dmt", governorate_code: "DMT", governorate_en: "Damietta", governorate_ar: "دمياط", fee_egp: 80, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-pts", governorate_code: "PTS", governorate_en: "Port Said", governorate_ar: "بورسعيد", fee_egp: 80, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-ism", governorate_code: "ISM", governorate_en: "Ismailia", governorate_ar: "الإسماعيلية", fee_egp: 80, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-suz", governorate_code: "SUZ", governorate_en: "Suez", governorate_ar: "السويس", fee_egp: 80, estimated_days: "2-3 Days", is_active: true },
  { id: "gov-fym", governorate_code: "FYM", governorate_en: "Fayoum", governorate_ar: "الفيوم", fee_egp: 85, estimated_days: "2-4 Days", is_active: true },
  { id: "gov-bns", governorate_code: "BNS", governorate_en: "Beni Suef", governorate_ar: "بني سويف", fee_egp: 85, estimated_days: "2-4 Days", is_active: true },
  { id: "gov-mny", governorate_code: "MNY", governorate_en: "Minya", governorate_ar: "المنيا", fee_egp: 90, estimated_days: "3-4 Days", is_active: true },
  { id: "gov-ast", governorate_code: "AST", governorate_en: "Assiut", governorate_ar: "أسيوط", fee_egp: 95, estimated_days: "3-4 Days", is_active: true },
  { id: "gov-shg", governorate_code: "SHG", governorate_en: "Sohag", governorate_ar: "سوهاج", fee_egp: 95, estimated_days: "3-5 Days", is_active: true },
  { id: "gov-qna", governorate_code: "QNA", governorate_en: "Qena", governorate_ar: "قنا", fee_egp: 100, estimated_days: "3-5 Days", is_active: true },
  { id: "gov-lxr", governorate_code: "LXR", governorate_en: "Luxor", governorate_ar: "الأقصر", fee_egp: 100, estimated_days: "3-5 Days", is_active: true },
  { id: "gov-asw", governorate_code: "ASW", governorate_en: "Aswan", governorate_ar: "أسوان", fee_egp: 110, estimated_days: "3-5 Days", is_active: true },
  { id: "gov-rds", governorate_code: "RDS", governorate_en: "Red Sea", governorate_ar: "البحر الأحمر", fee_egp: 110, estimated_days: "3-5 Days", is_active: true },
  { id: "gov-mtr", governorate_code: "MTR", governorate_en: "Matrouh", governorate_ar: "مطروح", fee_egp: 110, estimated_days: "3-5 Days", is_active: true },
  { id: "gov-nvl", governorate_code: "NVL", governorate_en: "New Valley", governorate_ar: "الوادي الجديد", fee_egp: 120, estimated_days: "4-6 Days", is_active: true },
  { id: "gov-nsn", governorate_code: "NSN", governorate_en: "North Sinai", governorate_ar: "شمال سيناء", fee_egp: 120, estimated_days: "4-6 Days", is_active: true },
  { id: "gov-ssn", governorate_code: "SSN", governorate_en: "South Sinai", governorate_ar: "جنوب سيناء", fee_egp: 115, estimated_days: "3-5 Days", is_active: true },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-demo-1",
    order_code: "SEEN-4821",
    customer_name: "Youssef Tarek",
    customer_phone: "01012345678",
    customer_email: "youssef@example.com",
    governorate_code: "CAI",
    governorate_name: "Cairo",
    city_area: "Heliopolis — Safir",
    street_address: "14 El-Mirghany St, Apt 5",
    notes: "Call before arrival",
    payment_method: "instapay",
    payment_receipt_url: "",
    subtotal_egp: 2100,
    shipping_egp: 65,
    discount_egp: 210,
    coupon_code: "SEEN10",
    total_egp: 1955,
    status: "shipped",
    stock_deducted: true,
    items: [
      {
        id: "oi-1",
        product_id: "prod-essentials-hoodie",
        variant_id: "prod-essentials-hoodie-obsidian-black-l",
        product_name: "Essentials Fear of God Heavyweight Hoodie",
        size: "L",
        color_name: "Obsidian Black",
        unit_price_egp: 1150,
        quantity: 1,
        image_url: "/products/Dhaj8s2I9Da.webp",
      },
      {
        id: "oi-2",
        product_id: "prod-ch-crewneck",
        variant_id: "prod-ch-crewneck-pure-white-l",
        product_name: "Chrome Horseshoe Graphic Crewneck",
        size: "L",
        color_name: "Pure White",
        unit_price_egp: 950,
        quantity: 1,
        image_url: "/products/Dhfq4TDir7X.webp",
      },
    ],
    created_at: "2026-12-27T15:30:00Z",
  },
  {
    id: "ord-demo-2",
    order_code: "SEEN-4829",
    customer_name: "Karim Hassan",
    customer_phone: "01198765432",
    governorate_code: "GIZ",
    governorate_name: "Giza",
    city_area: "Sheikh Zayed",
    street_address: "Rawdat Zayed, Building 12",
    payment_method: "cod",
    subtotal_egp: 2150,
    shipping_egp: 65,
    discount_egp: 0,
    total_egp: 2215,
    status: "pending",
    stock_deducted: true,
    items: [
      {
        id: "oi-3",
        product_id: "prod-balmain-bomber",
        variant_id: "prod-balmain-bomber-obsidian-matte-m",
        product_name: "Balmain Paris Embossed Matte Bomber",
        size: "M",
        color_name: "Obsidian Matte",
        unit_price_egp: 2150,
        quantity: 1,
        image_url: "/products/DhVaAkwpfY7.webp",
      },
    ],
    created_at: "2026-12-28T11:20:00Z",
  },
];
