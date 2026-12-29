"use client";

import React, { useEffect, useState } from "react";
import { Check, Plus, Save, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { toWhatsAppIntlPhone } from "@/lib/utils";
import type { Category, Coupon, SiteSettings } from "@/types/store";

export function AdminCmsTab() {
  const {
    settings,
    updateSettings,
    categories,
    saveCategory,
    deleteCategory,
    coupons,
    saveCoupon,
    deleteCoupon,
    shippingRates,
    updateShippingRate,
  } = useStore();

  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [newCouponValue, setNewCouponValue] = useState(15);
  const [newCouponMin, setNewCouponMin] = useState(500);

  const [newCatEn, setNewCatEn] = useState("");
  const [newCatAr, setNewCatAr] = useState("");

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: SiteSettings = {
      ...draftSettings,
      whatsapp_number: toWhatsAppIntlPhone(draftSettings.whatsapp_number),
      order_receiver_whatsapp: toWhatsAppIntlPhone(
        draftSettings.order_receiver_whatsapp || draftSettings.whatsapp_number
      ),
      instapay_handle: (draftSettings.instapay_handle || "").trim(),
      vodafone_cash_number: (draftSettings.vodafone_cash_number || "").trim(),
    };
    setDraftSettings(cleaned);
    await updateSettings(cleaned);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const coupon: Coupon = {
      id: `cpn-${Date.now()}`,
      code: newCouponCode.trim().toUpperCase(),
      discount_type: newCouponType,
      discount_value: newCouponValue,
      min_order_egp: newCouponMin,
      max_uses: 500,
      used_count: 0,
      expires_at: null,
      is_active: true,
    };
    await saveCoupon(coupon);
    setNewCouponCode("");
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;
    const slug = newCatEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const cat: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name_en: newCatEn.trim(),
      name_ar: newCatAr.trim() || newCatEn.trim(),
      description_en: "SEEN Men's Wear curated silhouette",
      description_ar: "تصميم حصري من SEEN Men's Wear",
      image_url:
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
      sort_order: categories.length + 1,
      is_active: true,
    };
    await saveCategory(cat);
    setNewCatEn("");
    setNewCatAr("");
  };

  return (
    <div className="space-y-8">
      {/* 1. Storefront Hero, Announcement & Brand Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold uppercase text-white">
              Hero Banner, Announcement & Payment Settings
            </h2>
            <p className="text-xs text-white/50">
              Updates reflect live on the Storefront Home & Checkout.
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-black uppercase tracking-widest text-black hover:bg-white/90"
          >
            {savedToast ? (
              <>
                <Check className="h-4 w-4" /> Saved
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Save Settings
              </>
            )}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-xs uppercase text-white/60">
              Top Announcement Bar
            </label>
            <input
              type="text"
              value={draftSettings.announcement_en}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  announcement_en: e.target.value,
                  announcement_ar: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs uppercase text-white/60">
              Hero Headline
            </label>
            <input
              type="text"
              value={draftSettings.hero_headline_en}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  hero_headline_en: e.target.value,
                  hero_headline_ar: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-white/55">
              Free Shipping Threshold (EGP)
            </label>
            <input
              type="number"
              value={draftSettings.free_shipping_threshold_egp}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  free_shipping_threshold_egp: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-white/55">
              Storefront Support WhatsApp (with 20)
            </label>
            <input
              type="text"
              value={draftSettings.whatsapp_number}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  whatsapp_number: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-emerald-300">
              Order Receiver WhatsApp (Gets All Buyer Info)
            </label>
            <input
              type="text"
              value={
                draftSettings.order_receiver_whatsapp ||
                draftSettings.whatsapp_number
              }
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  order_receiver_whatsapp: e.target.value,
                })
              }
              placeholder="e.g. 01113620712 or 2010..."
              className="w-full rounded-xl border border-emerald-500/30 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
            />
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-white/70">
              <input
                type="checkbox"
                checked={draftSettings.auto_open_order_whatsapp !== false}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    auto_open_order_whatsapp: e.target.checked,
                  })
                }
                className="accent-emerald-400"
              />
              Auto-open WhatsApp with full buyer dossier on Checkout
            </label>
          </div>
          {/* Payment Receiving Numbers: InstaPay & Vodafone Cash */}
          <div className="sm:col-span-2 grid gap-4 rounded-2xl border border-white/12 bg-white/[0.02] p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-sky-300">
                InstaPay Number or IPA Address
              </label>
              <input
                type="text"
                value={draftSettings.instapay_handle}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    instapay_handle: e.target.value,
                  })
                }
                placeholder="e.g. 01113620712 or seenfor.eg@instapay"
                className="w-full rounded-xl border border-sky-400/30 bg-black/60 px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-white/35 focus:border-sky-300 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-white/45">
                Customers transfer to this number or IPA when selecting InstaPay at Checkout.
              </p>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-red-300">
                Vodafone Cash Wallet Number
              </label>
              <input
                type="text"
                value={draftSettings.vodafone_cash_number}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    vodafone_cash_number: e.target.value,
                  })
                }
                placeholder="e.g. 01012345678"
                className="w-full rounded-xl border border-red-400/30 bg-black/60 px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-white/35 focus:border-red-300 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-white/45">
                Customers transfer to this wallet number when selecting Vodafone Cash at Checkout.
              </p>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-white/55">
              Cloudinary Cloud Name (Optional — 25GB Free CDN)
            </label>
            <input
              type="text"
              value={draftSettings.cloudinary_cloud_name || ""}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  cloudinary_cloud_name: e.target.value,
                })
              }
              placeholder="e.g. dseenforeg (or leave blank to use live Supabase CDN)"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-white/55">
              Cloudinary Unsigned Upload Preset (Optional)
            </label>
            <input
              type="text"
              value={draftSettings.cloudinary_upload_preset || ""}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  cloudinary_upload_preset: e.target.value,
                })
              }
              placeholder="e.g. seenfor_unsigned"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
            />
          </div>
        </div>
      </form>

      {/* 2. Promo Codes & Categories Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Promo Codes */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6">
          <h3 className="mb-4 font-display text-base font-bold uppercase text-white">
            Promo / Discount Codes
          </h3>
          <form onSubmit={handleAddCoupon} className="mb-4 grid grid-cols-4 gap-2">
            <input
              type="text"
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value)}
              placeholder="CODE"
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 font-mono text-xs uppercase text-white"
            />
            <select
              value={newCouponType}
              onChange={(e) =>
                setNewCouponType(e.target.value as "percentage" | "fixed")
              }
              className="rounded-xl border border-white/10 bg-[#0d0d14] px-2 py-2 text-xs text-white"
            >
              <option value="percentage">% Off</option>
              <option value="fixed">EGP Off</option>
            </select>
            <input
              type="number"
              value={newCouponValue}
              onChange={(e) => setNewCouponValue(Number(e.target.value))}
              className="rounded-xl border border-white/10 bg-black/50 px-2 py-2 font-mono text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-white text-xs font-bold text-black"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="space-y-2">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-white">
                    {c.code}
                  </span>
                  <span className="ms-2 text-white/60">
                    {c.discount_type === "percentage"
                      ? `${c.discount_value}% OFF`
                      : `EGP ${c.discount_value} OFF`}{" "}
                    · Used {c.used_count}x
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6">
          <h3 className="mb-4 font-display text-base font-bold uppercase text-white">
            Store Categories
          </h3>
          <form onSubmit={handleAddCategory} className="mb-4 flex gap-2">
            <input
              type="text"
              value={newCatEn}
              onChange={(e) => setNewCatEn(e.target.value)}
              placeholder="Category Name"
              className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-white px-5 text-xs font-bold uppercase text-black"
            >
              Add
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-sm"
              >
                <span className="text-white">{cat.name_en}</span>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. All 27 Egyptian Governorates Shipping Rates */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6">
        <h3 className="mb-4 font-display text-base font-bold uppercase text-white">
          Egyptian Governorates Shipping Fees (All 27 Governorates)
        </h3>
        <div className="grid max-h-96 grid-cols-1 gap-2.5 overflow-y-auto pe-2 sm:grid-cols-2 lg:grid-cols-3">
          {shippingRates.map((rate) => (
            <div
              key={rate.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-white">{rate.governorate_en}</p>
                <p className="text-[10px] text-white/45">
                  {rate.governorate_ar} · {rate.estimated_days}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-mono text-[10px] text-white/45">EGP</span>
                <input
                  type="number"
                  min={0}
                  value={rate.fee_egp}
                  onChange={(e) =>
                    updateShippingRate({
                      ...rate,
                      fee_egp: Number(e.target.value),
                    })
                  }
                  className="w-16 rounded-lg border border-white/15 bg-black/60 px-2 py-1 text-center font-mono text-xs text-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
