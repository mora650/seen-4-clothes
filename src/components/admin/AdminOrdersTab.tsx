"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  Maximize2,
  MessageCircle,
  Package,
  Printer,
  RefreshCw,
  Save,
  Search,
  Send,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/store/BrandLogo";
import {
  buildCustomerFollowUpWhatsApp,
  buildCustomerTrackUrl,
  buildWhatsAppOrderUrl,
  formatEGP,
  toWhatsAppIntlPhone,
} from "@/lib/utils";
import type { Order, OrderItem, OrderStatus } from "@/types/store";

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "1. Pending Review",
  confirmed: "2. Approved & Preparing",
  shipped: "3. Shipped / Out for Delivery",
  delivered: "4. Delivered",
  cancelled: "✕ Cancelled",
};

const NEXT_STAGE_MAP: Partial<
  Record<OrderStatus, { next: OrderStatus; label: string }>
> = {
  pending: { next: "confirmed", label: "Approve" },
  confirmed: { next: "shipped", label: "Mark Shipped" },
  shipped: { next: "delivered", label: "Mark Delivered" },
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-amber-500/20 text-amber-300",
  confirmed: "bg-sky-500/20 text-sky-300",
  shipped: "bg-purple-500/20 text-purple-300",
  delivered: "bg-emerald-500/20 text-emerald-300",
  cancelled: "bg-red-500/20 text-red-300",
};

interface LightboxState {
  title: string;
  subtitle: string;
  images: string[];
  index: number;
  slug?: string;
}

interface AdminOrdersTabProps {
  initialSelectedOrderId?: string | null;
  onClearInitialOrder?: () => void;
}

export function AdminOrdersTab({
  initialSelectedOrderId,
  onClearInitialOrder,
}: AdminOrdersTabProps = {}) {
  const {
    orders,
    products,
    refreshAdminOrders,
    updateOrderStatus,
    settings,
    updateSettings,
  } = useStore();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [syncingOrders, setSyncingOrders] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [copiedTrackId, setCopiedTrackId] = useState<string | null>(null);

  const handleCopyTrackLink = async (order: Order) => {
    try {
      await navigator.clipboard.writeText(buildCustomerTrackUrl(order));
      setCopiedTrackId(order.id);
      setTimeout(() => setCopiedTrackId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCancelOrderClick = async (order: Order) => {
    if (order.status === "cancelled") return;
    // Require a quick 2nd confirmation tap when cancelling an already-approved/shipped/delivered order
    if (order.status !== "pending" && confirmCancelId !== order.id) {
      setConfirmCancelId(order.id);
      setTimeout(() => {
        setConfirmCancelId((curr) => (curr === order.id ? null : curr));
      }, 5000);
      return;
    }
    setConfirmCancelId(null);
    await handleStatusChange(order.id, "cancelled");
  };

  const handleRefreshOrders = async () => {
    setSyncingOrders(true);
    try {
      await refreshAdminOrders();
    } finally {
      setSyncingOrders(false);
    }
  };

  useEffect(() => {
    refreshAdminOrders();
    const onFocus = () => {
      refreshAdminOrders();
    };
    window.addEventListener("focus", onFocus);
    const interval = window.setInterval(() => {
      refreshAdminOrders();
    }, 20_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!initialSelectedOrderId) return;
    const found = orders.find((o) => o.id === initialSelectedOrderId);
    if (found) {
      setSelectedOrder(found);
      onClearInitialOrder?.();
    }
  }, [initialSelectedOrderId, orders, onClearInitialOrder]);

  const [receiverInput, setReceiverInput] = useState(
    settings.order_receiver_whatsapp || settings.whatsapp_number || ""
  );
  const [autoOpenWa, setAutoOpenWa] = useState(
    settings.auto_open_order_whatsapp !== false
  );
  const [savedReceiver, setSavedReceiver] = useState(false);

  useEffect(() => {
    setReceiverInput(
      settings.order_receiver_whatsapp || settings.whatsapp_number || ""
    );
    setAutoOpenWa(settings.auto_open_order_whatsapp !== false);
  }, [
    settings.order_receiver_whatsapp,
    settings.whatsapp_number,
    settings.auto_open_order_whatsapp,
  ]);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight" && lightbox.images.length > 1) {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index + 1) % prev.images.length }
            : null
        );
      }
      if (e.key === "ArrowLeft" && lightbox.images.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index:
                  (prev.index - 1 + prev.images.length) % prev.images.length,
              }
            : null
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  const resolveOrderItemMedia = (item: OrderItem) => {
    const matched = products.find(
      (p) => p.id === item.product_id || p.name_en === item.product_name
    );
    const primaryImage = item.image_url || matched?.images?.[0] || "";
    const gallery = matched?.images?.length
      ? primaryImage && !matched.images.includes(primaryImage)
        ? [primaryImage, ...matched.images]
        : matched.images
      : primaryImage
        ? [primaryImage]
        : [];
    const matchedVariant = matched?.variants?.find(
      (v) => v.id === item.variant_id || v.color_name === item.color_name
    );
    return {
      primaryImage,
      gallery,
      slug: matched?.slug || "",
      sku: matched?.sku || "",
      colorHex: matchedVariant?.color_hex || "",
    };
  };

  const openItemLightbox = (item: OrderItem) => {
    const media = resolveOrderItemMedia(item);
    if (!media.gallery.length) return;
    setLightbox({
      title: item.product_name,
      subtitle: `Size ${item.size} · ${item.color_name} · Qty ×${item.quantity}${media.sku ? ` · SKU ${media.sku}` : ""}`,
      images: media.gallery,
      index: 0,
      slug: media.slug || undefined,
    });
  };

  const openReceiptLightbox = (order: Order) => {
    if (!order.payment_receipt_url) return;
    const methodLabel =
      order.payment_method === "instapay"
        ? "InstaPay"
        : order.payment_method === "vodafone_cash"
          ? "Vodafone Cash"
          : "Payment";
    setLightbox({
      title: `${methodLabel} Transfer Receipt — ${order.order_code}`,
      subtitle: `${order.customer_name} (${order.customer_phone}) · Total ${formatEGP(order.total_egp)}`,
      images: [order.payment_receipt_url],
      index: 0,
    });
  };

  const activeReceiverPhone =
    settings.order_receiver_whatsapp || settings.whatsapp_number || "201113620712";

  const handleSaveReceiver = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = toWhatsAppIntlPhone(receiverInput, activeReceiverPhone);
    await updateSettings({
      ...settings,
      order_receiver_whatsapp: normalized,
      auto_open_order_whatsapp: autoOpenWa,
    });
    setReceiverInput(normalized);
    setSavedReceiver(true);
    setTimeout(() => setSavedReceiver(false), 2000);
  };

  const testWhatsAppUrl = `https://wa.me/${toWhatsAppIntlPhone(
    receiverInput || activeReceiverPhone
  )}?text=${encodeURIComponent(
    "TEST ORDER ALERT — SEEN 4 CLOTHES (@seenfor.eg)\nYour WhatsApp number is successfully linked to receive all new buyer & order details!"
  )}`;

  const pendingCount = orders.filter((o) => o.status === "pending").length;

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const itemNames = o.items.map((i) => i.product_name).join(" ");
      return `${o.order_code} ${o.customer_name} ${o.customer_phone} ${itemNames}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  return (
    <div className="space-y-6">
      {/* Linked Order-Receiver WhatsApp Card */}
      <form
        onSubmit={handleSaveReceiver}
        className="no-print rounded-2xl border border-emerald-500/25 bg-[#0a100e] p-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Linked Order-Receiver WhatsApp
              </h2>
            </div>
            <p className="text-xs text-white/60">
              All buyer information (name, phone, address, items, product photo links, payment &amp; receipt) is sent to this WhatsApp number on checkout and via 1-click forward below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={receiverInput}
              onChange={(e) => setReceiverInput(e.target.value)}
              placeholder="e.g. 01113620712 or 2010..."
              className="w-52 rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-xs text-white/80">
              <input
                type="checkbox"
                checked={autoOpenWa}
                onChange={(e) => setAutoOpenWa(e.target.checked)}
                className="accent-emerald-400"
              />
              Auto-send on Checkout
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-white/90"
            >
              {savedReceiver ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Saved
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" /> Save Number
                </>
              )}
            </button>
            <a
              href={testWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <Send className="h-3.5 w-3.5" /> Test
            </a>
          </div>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="relative min-w-[240px] max-w-md flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order code, phone, name, or product..."
            className="w-full rounded-xl border border-white/10 bg-black/50 py-2.5 pe-4 ps-10 text-xs text-white focus:border-white/35 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRefreshOrders}
            disabled={syncingOrders}
            title="Sync Live Orders Now"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${syncingOrders ? "animate-spin" : ""}`}
            />
            Sync
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase ${
              statusFilter === "all"
                ? "bg-white font-bold text-black"
                : "border border-white/10 text-white/65"
            }`}
          >
            All ({orders.length})
          </button>
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase ${
                statusFilter === st
                  ? "bg-white font-bold text-black"
                  : st === "pending" && pendingCount > 0
                    ? "border border-amber-400/40 bg-amber-500/10 text-amber-300"
                    : "border border-white/10 text-white/65"
              }`}
            >
              {STATUS_LABELS[st]}
              {st === "pending" && pendingCount > 0 ? ` (${pendingCount})` : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile & Tablet Visual Order Cards (No Horizontal Scroll Needed) */}
      <div className="no-print space-y-4 lg:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0b10] px-4 py-12 text-center font-mono text-xs text-white/45">
            No orders in this filter yet. New customer orders appear here automatically.
          </div>
        ) : (
          filtered.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl border border-white/[0.1] bg-[#0b0b10] p-4 space-y-3.5"
            >
              {/* Card Header: Order Code, Status, Total */}
              <div className="flex items-start justify-between gap-2 border-b border-white/[0.07] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-white">
                      {o.order_code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${STATUS_COLORS[o.status]}`}
                    >
                      {STATUS_LABELS[o.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-white">
                    {o.customer_name}{" "}
                    <span className="font-mono font-normal text-white/55">
                      · {o.customer_phone}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/55">
                    {o.governorate_name} — {o.city_area}
                  </p>
                </div>
                <div className="text-end shrink-0">
                  <p className="font-mono text-sm font-bold text-white">
                    {formatEGP(o.total_egp)}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-white/55">
                    {o.payment_method.replace("_", " ")}
                  </p>
                  {o.payment_receipt_url && (
                    <button
                      type="button"
                      onClick={() => openReceiptLightbox(o)}
                      className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300"
                    >
                      <Maximize2 className="h-2.5 w-2.5" />
                      Receipt
                    </button>
                  )}
                </div>
              </div>

              {/* Prominent Ordered Product Photos */}
              <div className="space-y-2.5">
                {o.items.map((item) => {
                  const media = resolveOrderItemMedia(item);
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-black/50 p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => openItemLightbox(item)}
                        disabled={!media.primaryImage}
                        className="group relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-black"
                      >
                        {media.primaryImage ? (
                          <>
                            <Image
                              src={media.primaryImage}
                              alt={item.product_name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                            <span className="absolute bottom-1 end-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white">
                              <Maximize2 className="h-2.5 w-2.5" />
                            </span>
                          </>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-white/30">
                            <Package className="h-5 w-5" />
                          </div>
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold leading-snug text-white">
                          {item.product_name}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                            SIZE: {item.size}
                          </span>
                          <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-white/80">
                            {item.color_name}
                          </span>
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                            ×{item.quantity}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          {media.primaryImage && (
                            <button
                              type="button"
                              onClick={() => openItemLightbox(item)}
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-sky-300"
                            >
                              <Maximize2 className="h-3 w-3" />
                              View Photo
                            </button>
                          )}
                          {media.slug && (
                            <Link
                              href={`/product/${media.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-white/60"
                            >
                              Store <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live Customer Track Stage Controller (Mobile Card) */}
              <div className="rounded-xl border border-white/[0.08] bg-black/50 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/60">
                    Live Customer Track Stage
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyTrackLink(o)}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-sky-300"
                    >
                      {copiedTrackId === o.id ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Track Link
                        </>
                      )}
                    </button>
                    <Link
                      href={`/track?code=${encodeURIComponent(o.order_code)}&phone=${encodeURIComponent(o.customer_phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-white/65"
                    >
                      Preview <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
                <select
                  aria-label="Live customer tracking stage"
                  value={o.status}
                  onChange={(e) =>
                    handleStatusChange(o.id, e.target.value as OrderStatus)
                  }
                  className={`w-full rounded-xl border border-white/15 bg-[#0e0e14] px-3 py-2 font-mono text-xs font-bold uppercase focus:border-white focus:outline-none ${STATUS_COLORS[o.status]}`}
                >
                  {STATUSES.map((st) => (
                    <option
                      key={st}
                      value={st}
                      className="bg-[#0e0e14] text-white"
                    >
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {NEXT_STAGE_MAP[o.status] && (
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(o.id, NEXT_STAGE_MAP[o.status]!.next)
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-black uppercase text-black"
                  >
                    {o.status === "confirmed" ? (
                      <Truck className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {NEXT_STAGE_MAP[o.status]!.label}
                  </button>
                )}
                {o.status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => handleCancelOrderClick(o)}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      confirmCancelId === o.id
                        ? "bg-red-500 text-white"
                        : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {confirmCancelId === o.id ? "Confirm Cancel?" : "Cancel"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedOrder(o)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-bold text-white"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Review &amp; Slip
                </button>
                <a
                  href={buildCustomerFollowUpWhatsApp(o)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-emerald-500/35 p-2 text-emerald-400"
                  title="WhatsApp Customer with Live Track Link"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Orders Table */}
      <div className="no-print hidden overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0b0b10] lg:block">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-[10px] uppercase tracking-wider text-white/50">
            <tr>
              <th className="px-4 py-3 text-start">Order Code</th>
              <th className="px-4 py-3 text-start">Customer</th>
              <th className="px-4 py-3 text-start">Ordered Pieces</th>
              <th className="px-4 py-3 text-start">Governorate</th>
              <th className="px-4 py-3 text-start">Payment</th>
              <th className="px-4 py-3 text-start">Total</th>
              <th className="px-4 py-3 text-start">Live Track Stage</th>
              <th className="px-4 py-3 text-end">Actions &amp; Cancel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center font-mono text-xs text-white/45"
                >
                  No orders in this filter yet. New customer orders appear here as Pending Review.
                </td>
              </tr>
            ) : (
              filtered.map((o) => {
                const totalPieces = o.items.reduce(
                  (sum, it) => sum + it.quantity,
                  0
                );
                const firstItem = o.items[0];
                return (
                  <tr key={o.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono font-bold text-white">
                      {o.order_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">
                        {o.customer_name}
                      </p>
                      <p className="font-mono text-[10px] text-white/50">
                        {o.customer_phone}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          {o.items.slice(0, 3).map((item) => {
                            const media = resolveOrderItemMedia(item);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => openItemLightbox(item)}
                                title={`Click to zoom HD: ${item.product_name} (${item.size} / ${item.color_name})`}
                                className="group relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-black/70 transition hover:border-white"
                              >
                                {media.primaryImage ? (
                                  <>
                                    <Image
                                      src={media.primaryImage}
                                      alt={item.product_name}
                                      fill
                                      sizes="64px"
                                      className="object-cover transition duration-300 group-hover:scale-105"
                                    />
                                    <span className="absolute start-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white opacity-85 transition group-hover:bg-white group-hover:text-black">
                                      <Maximize2 className="h-2.5 w-2.5" />
                                    </span>
                                  </>
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-white/30">
                                    <Package className="h-5 w-5" />
                                  </div>
                                )}
                                <span className="absolute bottom-1 end-1 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                  ×{item.quantity}
                                </span>
                              </button>
                            );
                          })}
                          {o.items.length > 3 && (
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(o)}
                              className="flex h-20 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] font-mono text-[10px] font-bold text-white/75 hover:border-white hover:text-white"
                            >
                              +{o.items.length - 3}
                            </button>
                          )}
                        </div>
                        {firstItem && (
                          <div className="min-w-0 max-w-[195px]">
                            <p className="truncate font-semibold text-white">
                              {firstItem.product_name}
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[10px] text-white/60">
                              SIZE {firstItem.size} · {firstItem.color_name}
                              {o.items.length > 1
                                ? ` · ${totalPieces} pcs`
                                : ""}
                            </p>
                            <button
                              type="button"
                              onClick={() => openItemLightbox(firstItem)}
                              className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300 transition hover:text-sky-200"
                            >
                              <Maximize2 className="h-2.5 w-2.5" />
                              View Product Photo
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/75">
                      {o.governorate_name} — {o.city_area}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono uppercase text-white/80">
                        {o.payment_method.replace("_", " ")}
                      </p>
                      {o.payment_receipt_url ? (
                        <button
                          type="button"
                          onClick={() => openReceiptLightbox(o)}
                          className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-black"
                        >
                          <Maximize2 className="h-2.5 w-2.5" />
                          View Receipt
                        </button>
                      ) : o.payment_method !== "cod" ? (
                        <span className="mt-1 inline-block rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                          No Receipt
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-white">
                      {formatEGP(o.total_egp)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Live track stage for ${o.order_code}`}
                        value={o.status}
                        onChange={(e) =>
                          handleStatusChange(o.id, e.target.value as OrderStatus)
                        }
                        className={`cursor-pointer rounded-xl border border-white/15 bg-[#0e0e14] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase focus:border-white focus:outline-none ${STATUS_COLORS[o.status]}`}
                      >
                        {STATUSES.map((st) => (
                          <option
                            key={st}
                            value={st}
                            className="bg-[#0e0e14] text-white"
                          >
                            {STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                      <div className="mt-1.5 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleCopyTrackLink(o)}
                          className="inline-flex items-center gap-1 font-mono text-[10px] text-sky-300 hover:text-sky-200"
                        >
                          {copiedTrackId === o.id ? (
                            <>
                              <Check className="h-2.5 w-2.5" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-2.5 w-2.5" /> Copy Track
                            </>
                          )}
                        </button>
                        <Link
                          href={`/track?code=${encodeURIComponent(o.order_code)}&phone=${encodeURIComponent(o.customer_phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-mono text-[10px] text-white/55 hover:text-white"
                        >
                          Track <ExternalLink className="h-2.5 w-2.5" />
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {NEXT_STAGE_MAP[o.status] && (
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(
                                o.id,
                                NEXT_STAGE_MAP[o.status]!.next
                              )
                            }
                            title={`Advance to ${NEXT_STAGE_MAP[o.status]!.label}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-black"
                          >
                            {o.status === "confirmed" ? (
                              <Truck className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {NEXT_STAGE_MAP[o.status]!.label}
                          </button>
                        )}
                        {o.status !== "cancelled" && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrderClick(o)}
                            title="Cancel Order & Restore Stock (works even after Approved)"
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                              confirmCancelId === o.id
                                ? "bg-red-500 text-white"
                                : "bg-red-500/15 text-red-300 hover:bg-red-500 hover:text-white"
                            }`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            {confirmCancelId === o.id ? "Confirm?" : "Cancel"}
                          </button>
                        )}
                        <a
                          href={buildWhatsAppOrderUrl(o, activeReceiverPhone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Forward Full Buyer Info to Linked WhatsApp"
                          className="rounded-lg border border-sky-400/30 p-1.5 text-sky-300 hover:bg-sky-500/20"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href={buildCustomerFollowUpWhatsApp(o)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="WhatsApp Customer with Live Track Link"
                          className="rounded-lg border border-emerald-500/30 p-1.5 text-emerald-400 hover:bg-emerald-500/20"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white hover:text-black"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Review
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order Review, Approval & Printable Slip Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b0b10] p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="mb-2">
                  <BrandLogo size="sm" className="print:hidden" />
                  <BrandLogo
                    size="sm"
                    variant="dark"
                    className="hidden print:inline-flex"
                  />
                </div>
                <p className="font-mono text-[10px] uppercase text-white/50">
                  SEEN 4 CLOTHES — ORDER REVIEW SLIP
                </p>
                <h2 className="font-display text-2xl font-extrabold text-white">
                  {selectedOrder.order_code}
                </h2>
              </div>
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-bold text-white hover:bg-white hover:text-black"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Slip
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-full border border-white/15 p-2 text-white/70 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Dedicated Pending Review Decision Banner */}
            {selectedOrder.status === "pending" && (
              <div className="no-print mb-6 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
                <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-amber-200">
                  Awaiting Admin Review — Verify Buyer, Ordered Pieces &amp; Receipt Below
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(selectedOrder.id, "confirmed")
                    }
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-black transition hover:bg-emerald-300"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve &amp; Confirm Order
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(selectedOrder.id, "cancelled")
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-red-400/40 bg-red-500/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-red-300 transition hover:bg-red-500 hover:text-white"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject &amp; Restore Stock
                  </button>
                </div>
              </div>
            )}

            {/* One-Click Live Tracking Stage Pipeline (Syncs Instantly to Customer /track) */}
            <div className="no-print mb-6 rounded-2xl border border-white/10 bg-black/40 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/65">
                  Customer Live Tracking Stage (Updates /track Instantly)
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopyTrackLink(selectedOrder)}
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-sky-300 hover:text-sky-200"
                  >
                    {copiedTrackId === selectedOrder.id ? (
                      <>
                        <Check className="h-3 w-3" /> Track Link Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Track Link
                      </>
                    )}
                  </button>
                  <Link
                    href={`/track?code=${encodeURIComponent(selectedOrder.order_code)}&phone=${encodeURIComponent(selectedOrder.customer_phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-white/75 hover:text-white"
                  >
                    Open Customer Track <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, st)}
                    className={`rounded-full px-3.5 py-2 font-mono text-xs font-bold uppercase transition ${
                      selectedOrder.status === st
                        ? st === "cancelled"
                          ? "bg-red-500 text-white"
                          : "bg-white text-black"
                        : st === "cancelled"
                          ? "border border-red-400/35 bg-red-500/10 text-red-300 hover:bg-red-500 hover:text-white"
                          : "border border-white/15 text-white/70 hover:border-white"
                    }`}
                  >
                    {STATUS_LABELS[st]}
                  </button>
                ))}
              </div>
              {selectedOrder.status !== "cancelled" && (
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-[11px] text-white/50">
                    Need to cancel even after approval? Stock is automatically restored.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCancelOrderClick(selectedOrder)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
                      confirmCancelId === selectedOrder.id
                        ? "bg-red-500 text-white"
                        : "border border-red-400/40 bg-red-500/15 text-red-300 hover:bg-red-500 hover:text-white"
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {confirmCancelId === selectedOrder.id
                      ? "Confirm Cancel & Restore Stock?"
                      : "Cancel Order"}
                  </button>
                </div>
              )}
            </div>

            {/* Customer Info */}
            <div className="mb-5 grid gap-3 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] uppercase text-white/45">
                  Buyer Information
                </p>
                <p className="mt-1 font-bold text-white">
                  {selectedOrder.customer_name}
                </p>
                <p className="font-mono text-white/75">
                  {selectedOrder.customer_phone}
                </p>
                {selectedOrder.customer_email && (
                  <p className="text-white/60">{selectedOrder.customer_email}</p>
                )}
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-white/45">
                  Delivery Address
                </p>
                <p className="mt-1 text-white">
                  {selectedOrder.governorate_name} — {selectedOrder.city_area}
                </p>
                <p className="text-white/70">{selectedOrder.street_address}</p>
                {selectedOrder.notes && (
                  <p className="mt-1 text-amber-200/80">
                    Note: {selectedOrder.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Visual Ordered Pieces (Tap Photo to Zoom HD) */}
            <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                  Ordered Pieces ({selectedOrder.items.length}) — Tap any photo to zoom HD
                </p>
              </div>
              <div className="space-y-3">
                {selectedOrder.items.map((item) => {
                  const media = resolveOrderItemMedia(item);
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-3.5 rounded-xl border border-white/[0.08] bg-black/45 p-3"
                    >
                      <button
                        type="button"
                        onClick={() => openItemLightbox(item)}
                        disabled={!media.primaryImage}
                        title="Tap to view full-screen HD photo"
                        className="group relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black sm:h-28 sm:w-24"
                      >
                        {media.primaryImage ? (
                          <>
                            <Image
                              src={media.primaryImage}
                              alt={item.product_name}
                              fill
                              sizes="112px"
                              className="object-cover transition duration-300 group-hover:scale-105"
                            />
                            <span className="no-print absolute bottom-1.5 end-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white opacity-90 transition group-hover:bg-white group-hover:text-black">
                              <Maximize2 className="h-3 w-3" />
                            </span>
                          </>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-white/30">
                            <Package className="h-6 w-6" />
                          </div>
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold leading-snug text-white">
                              {item.product_name}
                            </p>
                            {media.sku && (
                              <p className="mt-0.5 font-mono text-[10px] uppercase text-white/45">
                                SKU: {media.sku}
                              </p>
                            )}
                          </div>
                          <div className="text-end">
                            <p className="font-mono text-sm font-bold text-white">
                              {formatEGP(item.unit_price_egp * item.quantity)}
                            </p>
                            {item.quantity > 1 && (
                              <p className="font-mono text-[10px] text-white/45">
                                {formatEGP(item.unit_price_egp)} each
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-white">
                            SIZE: {item.size}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-white/85">
                            {media.colorHex && (
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-white/30"
                                style={{ backgroundColor: media.colorHex }}
                              />
                            )}
                            {item.color_name}
                          </span>
                          <span className="rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                            QTY: ×{item.quantity}
                          </span>
                        </div>

                        <div className="no-print mt-2.5 flex flex-wrap items-center gap-3">
                          {media.primaryImage && (
                            <button
                              type="button"
                              onClick={() => openItemLightbox(item)}
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300 hover:text-sky-200"
                            >
                              <Maximize2 className="h-3 w-3" />
                              Zoom Photo
                            </button>
                          )}
                          {media.slug && (
                            <Link
                              href={`/product/${media.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/65 hover:text-white"
                            >
                              View on Store
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-1 border-t border-white/10 pt-3">
                <div className="flex justify-between text-white/60">
                  <span>Shipping</span>
                  <span className="font-mono">
                    {formatEGP(selectedOrder.shipping_egp)}
                  </span>
                </div>
                {selectedOrder.discount_egp > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({selectedOrder.coupon_code})</span>
                    <span className="font-mono">
                      -{formatEGP(selectedOrder.discount_egp)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-bold text-white">
                  <span>Total ({selectedOrder.payment_method.toUpperCase()})</span>
                  <span className="font-mono">
                    {formatEGP(selectedOrder.total_egp)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Receipt Preview if uploaded */}
            {selectedOrder.payment_receipt_url && (
              <div className="mb-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.03] p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    {selectedOrder.payment_method === "instapay"
                      ? "InstaPay"
                      : "Vodafone Cash"}{" "}
                    Transfer Receipt Screenshot
                  </p>
                  <div className="no-print flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openReceiptLightbox(selectedOrder)}
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300 hover:text-sky-200"
                    >
                      <Maximize2 className="h-3 w-3" />
                      Zoom HD
                    </button>
                    <a
                      href={selectedOrder.payment_receipt_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/70 hover:text-white"
                    >
                      Open Original
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openReceiptLightbox(selectedOrder)}
                  title="Tap to zoom receipt full-screen HD"
                  className="group relative block h-60 w-full overflow-hidden rounded-xl border border-white/10 bg-black"
                >
                  <Image
                    src={selectedOrder.payment_receipt_url}
                    alt="Payment receipt"
                    fill
                    sizes="520px"
                    className="object-contain p-2 transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="no-print absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 rounded-full bg-black/80 px-3 py-1 font-mono text-[10px] font-semibold text-white transition group-hover:bg-white group-hover:text-black">
                    <Maximize2 className="h-3 w-3" />
                    Tap to Zoom HD
                  </span>
                </button>
              </div>
            )}

            <div className="no-print flex flex-wrap justify-end gap-3">
              <a
                href={buildWhatsAppOrderUrl(selectedOrder, activeReceiverPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-sky-200 hover:bg-sky-500/25"
              >
                <Send className="h-4 w-4" />
                Forward Buyer Info to Linked WhatsApp
              </a>
              <a
                href={buildCustomerFollowUpWhatsApp(selectedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-xs font-black uppercase tracking-widest text-black hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Customer Update
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen HD Product Photo Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b10] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-white">
                  {lightbox.title}
                </p>
                <p className="truncate font-mono text-[11px] text-white/60">
                  {lightbox.subtitle}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {lightbox.slug && (
                  <Link
                    href={`/product/${lightbox.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-white transition hover:bg-white hover:text-black"
                  >
                    Open Product
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Close photo zoom"
                  className="rounded-full border border-white/15 p-2 text-white/75 transition hover:bg-white hover:text-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex h-[65vh] max-h-[640px] w-full items-center justify-center bg-black">
              <Image
                src={lightbox.images[lightbox.index]}
                alt={lightbox.title}
                fill
                sizes="(max-width: 768px) 95vw, 768px"
                className="object-contain p-3"
              />
              {lightbox.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index:
                                (prev.index - 1 + prev.images.length) %
                                prev.images.length,
                            }
                          : null
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/75 p-2.5 text-white transition hover:bg-white hover:text-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index + 1) % prev.images.length,
                            }
                          : null
                      )
                    }
                    aria-label="Next photo"
                    className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/75 p-2.5 text-white transition hover:bg-white hover:text-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {lightbox.images.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-[#08080c] p-3">
                {lightbox.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev ? { ...prev, index: idx } : null
                      )
                    }
                    className={`relative h-14 w-12 shrink-0 overflow-hidden rounded-lg border transition ${
                      idx === lightbox.index
                        ? "border-white ring-1 ring-white"
                        : "border-white/15 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${lightbox.title} view ${idx + 1}`}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
