"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SmartImageUploader } from "@/components/admin/SmartImageUploader";
import { formatEGP } from "@/lib/utils";
import type { Product, ProductVariant, SizeOption } from "@/types/store";

const SIZES: SizeOption[] = ["S", "M", "L", "XL", "XXL"];

function createBlankProduct(defaultCategoryId: string): Product {
  const id = `prod-${Date.now()}`;
  const sku = `SEEN-${Math.floor(100 + Math.random() * 900)}`;
  const defaultColor = { name: "Obsidian Black", hex: "#0B0B0D" };
  return {
    id,
    slug: `new-drop-${Date.now().toString().slice(-4)}`,
    sku,
    name_en: "",
    name_ar: "",
    description_en: "",
    description_ar: "",
    category_id: defaultCategoryId,
    price_egp: 1200,
    sale_price_egp: null,
    images: [],
    is_featured: true,
    is_new_drop: true,
    is_active: true,
    fabric_care: "100% Heavyweight Egyptian Cotton — Cold wash inside out.",
    fit_type: "Oversized Boxy Fit",
    variants: SIZES.map((sz) => ({
      id: `${id}-obsidian-${sz.toLowerCase()}`,
      product_id: id,
      size: sz,
      color_name: defaultColor.name,
      color_hex: defaultColor.hex,
      stock: 5,
      sku_variant: `${sku}-OBS-${sz}`,
    })),
    created_at: new Date().toISOString(),
  };
}

export function AdminProductsTab() {
  const { products, categories, saveProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#2A2D34");

  const filtered = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return `${p.name_en} ${p.name_ar} ${p.sku}`.toLowerCase().includes(q);
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const slug =
      editing.slug.trim() ||
      editing.name_en
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    await saveProduct({ ...editing, slug });
    setEditing(null);
  };

  const addColorGroup = () => {
    if (!editing || !newColorName.trim()) return;
    const existing = editing.variants.some(
      (v) => v.color_name.toLowerCase() === newColorName.trim().toLowerCase()
    );
    if (existing) return;

    const added: ProductVariant[] = SIZES.map((sz) => ({
      id: `${editing.id}-${newColorName.trim().toLowerCase().replace(/\s+/g, "-")}-${sz.toLowerCase()}`,
      product_id: editing.id,
      size: sz,
      color_name: newColorName.trim(),
      color_hex: newColorHex,
      stock: 5,
      sku_variant: `${editing.sku}-${newColorName.trim().slice(0, 3).toUpperCase()}-${sz}`,
    }));
    setEditing({ ...editing, variants: [...editing.variants, ...added] });
    setNewColorName("");
  };

  const updateVariantStock = (variantId: string, stock: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      variants: editing.variants.map((v) =>
        v.id === variantId ? { ...v, stock: Math.max(0, stock) } : v
      ),
    });
  };

  const removeColorGroup = (colorName: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      variants: editing.variants.filter((v) => v.color_name !== colorName),
    });
  };

  const editingColors = editing
    ? Array.from(
        new Map(
          editing.variants.map((v) => [
            v.color_name,
            { name: v.color_name, hex: v.color_hex },
          ])
        ).values()
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or SKU..."
            className="w-full rounded-xl border border-white/10 bg-black/50 py-2.5 pe-4 ps-10 text-xs text-white focus:border-white/35 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing(createBlankProduct(categories[0]?.id || "cat-hoodies"))
          }
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-black uppercase tracking-widest text-black hover:bg-white/90"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0b0b10]">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-[10px] uppercase tracking-wider text-white/50">
            <tr>
              <th className="px-4 py-3 text-start">Product</th>
              <th className="px-4 py-3 text-start">Category</th>
              <th className="px-4 py-3 text-start">Price (EGP)</th>
              <th className="px-4 py-3 text-start">Total Stock</th>
              <th className="px-4 py-3 text-start">Badges</th>
              <th className="px-4 py-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filtered.map((p) => {
              const cat = categories.find((c) => c.id === p.category_id);
              const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-white/5">
                        {p.images[0] && (
                          <Image
                            src={p.images[0]}
                            alt={p.name_en}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{p.name_en}</p>
                        <p className="font-mono text-[10px] text-white/45">
                          {p.sku} · {p.images.length} photos
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/70">
                    {cat?.name_en || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    <span className="font-bold text-white">
                      {formatEGP(p.sale_price_egp ?? p.price_egp)}
                    </span>
                    {p.sale_price_egp && (
                      <span className="ms-1.5 text-[10px] text-white/40 line-through">
                        {formatEGP(p.price_egp)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        totalStock <= 5
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {totalStock} pcs
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          p.is_active
                            ? "bg-white/10 text-white"
                            : "bg-red-500/20 text-red-300"
                        }`}
                      >
                        {p.is_active ? "Active" : "Draft"}
                      </span>
                      {p.is_new_drop && (
                        <span className="rounded-full bg-white text-black px-2 py-0.5 font-mono text-[10px] font-bold">
                          DROP
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="rounded-lg border border-white/15 p-1.5 text-white/75 hover:border-white hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Product Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b0b10] p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-xl font-bold uppercase text-white">
                {products.some((p) => p.id === editing.id)
                  ? `Edit Product: ${editing.sku}`
                  : "Create New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/15 p-2 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Smart Bulk Image Uploader */}
              <SmartImageUploader
                images={editing.images}
                onChange={(imgs) => setEditing({ ...editing, images: imgs })}
              />

              {/* Core Fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                    Product Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name_en}
                    onChange={(e) =>
                      setEditing({ ...editing, name_en: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                    Product Name (Arabic) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="rtl"
                    value={editing.name_ar}
                    onChange={(e) =>
                      setEditing({ ...editing, name_ar: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                    Category
                  </label>
                  <select
                    value={editing.category_id}
                    onChange={(e) =>
                      setEditing({ ...editing, category_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d14] px-3.5 py-2.5 text-xs text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_en} ({c.name_ar})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                      Regular Price (EGP) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editing.price_egp}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          price_egp: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                      Sale Price (Optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.sale_price_egp ?? ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          sale_price_egp: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                    Description (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={editing.description_en}
                    onChange={(e) =>
                      setEditing({ ...editing, description_en: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-white/60">
                    Description (AR)
                  </label>
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={editing.description_ar}
                    onChange={(e) =>
                      setEditing({ ...editing, description_ar: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              {/* Status Toggles */}
              <div className="flex flex-wrap gap-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_active}
                    onChange={(e) =>
                      setEditing({ ...editing, is_active: e.target.checked })
                    }
                    className="accent-white"
                  />
                  <span>Active (Visible in Store)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_featured}
                    onChange={(e) =>
                      setEditing({ ...editing, is_featured: e.target.checked })
                    }
                    className="accent-white"
                  />
                  <span>Featured on Home</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_new_drop}
                    onChange={(e) =>
                      setEditing({ ...editing, is_new_drop: e.target.checked })
                    }
                    className="accent-white"
                  />
                  <span>New Drop Badge</span>
                </label>
              </div>

              {/* Variant Matrix (Color x Size Stock) */}
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-mono text-xs font-bold uppercase text-white">
                    Variant Inventory Matrix (Color × Size)
                  </h3>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="h-8 w-8 cursor-pointer rounded border border-white/20 bg-transparent"
                    />
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="New color name..."
                      className="rounded-lg border border-white/15 bg-black/60 px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={addColorGroup}
                      className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white hover:text-black"
                    >
                      + Color
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {editingColors.map((col) => (
                    <div
                      key={col.name}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-xs font-semibold text-white">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: col.hex }}
                          />
                          {col.name}
                        </span>
                        {editingColors.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeColorGroup(col.name)}
                            className="text-[11px] text-red-400 hover:underline"
                          >
                            Remove Color
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {SIZES.map((sz) => {
                          const v = editing.variants.find(
                            (item) =>
                              item.color_name === col.name && item.size === sz
                          );
                          if (!v) return null;
                          return (
                            <div key={v.id} className="text-center">
                              <span className="mb-1 block font-mono text-[10px] text-white/50">
                                {sz}
                              </span>
                              <input
                                type="number"
                                min={0}
                                value={v.stock}
                                onChange={(e) =>
                                  updateVariantStock(
                                    v.id,
                                    Number(e.target.value)
                                  )
                                }
                                className="w-full rounded-lg border border-white/15 bg-black/60 py-1.5 text-center font-mono text-xs text-white"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/20 px-6 py-2.5 text-xs font-bold uppercase text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-7 py-2.5 text-xs font-black uppercase tracking-widest text-black hover:bg-white/90"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
