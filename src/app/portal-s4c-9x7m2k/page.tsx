"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import { AdminCmsTab } from "@/components/admin/AdminCmsTab";
import { BrandLogo } from "@/components/store/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { formatEGP } from "@/lib/utils";

type AdminTab = "overview" | "products" | "orders" | "cms";

function AdminShell({
  onSignOut,
  adminEmail,
}: {
  onSignOut: () => void;
  adminEmail: string;
}) {
  const { products, orders, isSupabaseLive, refreshAdminOrders } = useStore();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [focusOrderId, setFocusOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (tab === "overview" || tab === "orders") {
      refreshAdminOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const validOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total_egp, 0);
  const avgOrderValue = validOrders.length
    ? Math.round(totalRevenue / validOrders.length)
    : 0;

  const statusCounts = {
    pending: orders.filter((o) => o.status === "pending").length,
    confirmed: orders.filter((o) => o.status === "confirmed").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
  };

  const lowStockVariants = products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock <= 3)
      .map((v) => ({
        productName: p.name_en,
        imageUrl: p.images[0] || "",
        sku: v.sku_variant,
        size: v.size,
        color: v.color_name,
        stock: v.stock,
      }))
  );

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Analytics", icon: BarChart3 },
    { id: "products", label: "Products & WebP", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "cms", label: "Storefront CMS", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050506] text-white">
      {/* Admin Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-white/[0.08] bg-[#08080c]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <BrandLogo size="sm" />
            <div className="hidden border-s border-white/15 ps-3.5 sm:block">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/85">
                ADMIN PORTAL
              </p>
              <p className="font-mono text-[10px] text-white/45">
                {adminEmail} · {isSupabaseLive ? "Supabase Live" : "Local Preview"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[11px] text-white/80 hover:border-white hover:text-white"
            >
              View Store <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25 px-3.5 py-2 font-mono text-[11px] text-red-300 hover:bg-red-500/15"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-white text-black"
                    : "border border-white/10 bg-white/[0.02] text-white/65 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {tab === "overview" && (
          <div className="space-y-8">
            {/* KPI Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-card rounded-2xl p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                  Total Revenue
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {formatEGP(totalRevenue)}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {validOrders.length} active orders
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                  Avg Order Value
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {formatEGP(avgOrderValue)}
                </p>
                <p className="mt-1 text-[11px] text-white/45">
                  Across Egypt COD &amp; InstaPay
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                  Pending / Shipped
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {statusCounts.pending} / {statusCounts.shipped}
                </p>
                <p className="mt-1 text-[11px] text-white/45">
                  Confirmed: {statusCounts.confirmed} · Delivered:{" "}
                  {statusCounts.delivered}
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                  Low Stock Alerts
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-amber-300">
                  {lowStockVariants.length}
                </p>
                <p className="mt-1 text-[11px] text-white/45">
                  Variants with ≤ 3 pieces left
                </p>
              </div>
            </div>

            {/* Order Status Visual Distribution + Low Stock Alerts */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6 lg:col-span-7">
                <h2 className="mb-5 font-display text-base font-bold uppercase text-white">
                  Order Pipeline Breakdown
                </h2>
                <div className="space-y-4">
                  {(
                    [
                      { label: "Pending", count: statusCounts.pending, color: "bg-amber-400" },
                      { label: "Confirmed", count: statusCounts.confirmed, color: "bg-sky-400" },
                      { label: "Shipped", count: statusCounts.shipped, color: "bg-purple-400" },
                      { label: "Delivered", count: statusCounts.delivered, color: "bg-emerald-400" },
                    ] as const
                  ).map((row) => {
                    const pct = orders.length
                      ? Math.round((row.count / orders.length) * 100)
                      : 0;
                    return (
                      <div key={row.label}>
                        <div className="mb-1.5 flex justify-between font-mono text-xs">
                          <span className="text-white/75">{row.label}</span>
                          <span className="text-white">
                            {row.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full ${row.color}`}
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6 lg:col-span-5">
                <div className="mb-4 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-300" />
                  <h2 className="font-display text-base font-bold uppercase text-white">
                    Low-Stock Variants
                  </h2>
                </div>
                <div className="max-h-60 space-y-2 overflow-y-auto pe-1">
                  {lowStockVariants.slice(0, 10).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {item.imageUrl && (
                          <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black">
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">
                            {item.productName}
                          </p>
                          <p className="font-mono text-[10px] text-white/50">
                            {item.size} · {item.color}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                        {item.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Orders — Visual Quick-View */}
            <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b10] p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold uppercase text-white">
                    Recent Orders — Visual Feed
                  </h2>
                  <p className="text-xs text-white/50">
                    Quick visual preview of ordered pieces. Open Orders tab to zoom HD photos &amp; approve.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-black"
                >
                  Manage Orders <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs text-white/45">
                  No orders yet.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {orders.slice(0, 6).map((o) => (
                    <div
                      key={o.id}
                      onClick={() => {
                        setFocusOrderId(o.id);
                        setTab("orders");
                      }}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition hover:border-white/25 hover:bg-white/[0.04]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex shrink-0 -space-x-2">
                          {o.items.slice(0, 2).map((item) => {
                            const matched = products.find(
                              (p) => p.id === item.product_id
                            );
                            const img =
                              item.image_url || matched?.images?.[0] || "";
                            return (
                              <div
                                key={item.id}
                                className="relative h-14 w-11 overflow-hidden rounded-lg border border-white/20 bg-black"
                              >
                                {img ? (
                                  <Image
                                    src={img}
                                    alt={item.product_name}
                                    fill
                                    sizes="44px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-white/30">
                                    <Package className="h-4 w-4" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div className="min-w-0 text-xs">
                          <p className="font-mono font-bold text-white">
                            {o.order_code}{" "}
                            <span className="font-sans font-medium text-white/65">
                              · {o.customer_name}
                            </span>
                          </p>
                          <p className="mt-0.5 truncate text-white/75">
                            {o.items[0]?.product_name}
                            {o.items.length > 1
                              ? ` +${o.items.length - 1} more`
                              : ""}
                          </p>
                          <p className="font-mono text-[10px] text-white/45">
                            {o.customer_phone} · {o.governorate_name}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-end">
                        <p className="font-mono text-xs font-bold text-white">
                          {formatEGP(o.total_egp)}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-white/10 px-2 py-0.5 font-mono text-[9px] uppercase text-white/80">
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "products" && <AdminProductsTab />}
        {tab === "orders" && (
          <AdminOrdersTab
            initialSelectedOrderId={focusOrderId}
            onClearInitialOrder={() => setFocusOrderId(null)}
          />
        )}
        {tab === "cms" && <AdminCmsTab />}
      </main>
    </div>
  );
}

export default function PrivateAdminPage() {
  return (
    <AdminAuthGate>
      {({ onSignOut, adminEmail }) => (
        <AdminShell onSignOut={onSignOut} adminEmail={adminEmail} />
      )}
    </AdminAuthGate>
  );
}
