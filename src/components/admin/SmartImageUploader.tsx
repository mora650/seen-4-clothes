"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CloudUpload,
  Loader2,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import {
  compressAndUploadImage,
  fetchServerMediaStatus,
  formatBytes,
  formatProviderLabel,
  isCloudinaryConfigured,
  type ServerMediaProvider,
} from "@/lib/cloudinary";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { useStore } from "@/context/StoreContext";

interface SmartImageUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
}

interface UploadLog {
  name: string;
  stats: string;
  provider: string;
}

export function SmartImageUploader({
  images,
  onChange,
}: SmartImageUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<UploadLog[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState("");
  const [serverCdn, setServerCdn] = useState<ServerMediaProvider>("none");

  const { settings } = useStore();
  const cloudOverride = {
    cloudName: settings.cloudinary_cloud_name,
    uploadPreset: settings.cloudinary_upload_preset,
  };
  const cloudinaryReady = isCloudinaryConfigured(cloudOverride);
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    let active = true;
    fetchServerMediaStatus().then((status) => {
      if (active) setServerCdn(status.provider);
    });
    return () => {
      active = false;
    };
  }, []);

  const cdnStatusLabel =
    serverCdn === "cloudflare-r2"
      ? "Cloudflare R2 Free CDN Live (10GB · Zero Egress)"
      : cloudinaryReady
        ? "Cloudinary Free CDN Connected (25GB)"
        : serverCdn === "vercel-blob" && supabaseReady
          ? "Vercel Blob + Supabase Dual Cloud CDN Live"
          : serverCdn === "vercel-blob"
            ? "Vercel Blob Free CDN Live"
            : supabaseReady
              ? "Supabase Cloud WebP CDN Live (Zero-Cost)"
              : "Local WebP Preview Mode";
  const anyCloudReady =
    cloudinaryReady || serverCdn !== "none" || supabaseReady;

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (!files.length) return;

    setUploading(true);
    setError("");
    const uploadedUrls: string[] = [];
    const newLogs: UploadLog[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await compressAndUploadImage(
          file,
          (p) => {
            const overall = Math.round(((i + p / 100) / files.length) * 100);
            setProgress(overall);
          },
          cloudOverride
        );
        uploadedUrls.push(res.url);
        newLogs.push({
          name: file.name,
          stats: `${formatBytes(res.originalSize)} → ${formatBytes(res.compressedSize)} WebP (-${res.savedPercent}%)`,
          provider: formatProviderLabel(res.provider),
        });
      }

      onChange([...images, ...uploadedUrls]);
      setLogs((prev) => [...newLogs, ...prev].slice(0, 6));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image compression/upload failed."
      );
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const moveImage = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const setPrimaryCover = (idx: number) => {
    if (idx === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    onChange([picked, ...copy]);
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const addManualUrl = () => {
    if (!urlInput.trim()) return;
    onChange([...images, urlInput.trim()]);
    setUrlInput("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="font-mono text-xs font-bold uppercase tracking-wider text-white/80">
          Smart Bulk WebP Image Uploader
        </label>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] ${
            anyCloudReady
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-amber-500/15 text-amber-300"
          }`}
        >
          <Zap className="h-3 w-3" />
          {cdnStatusLabel}
        </span>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging
            ? "border-white bg-white/10"
            : "border-white/15 bg-black/40 hover:border-white/35"
        }`}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />

        {uploading ? (
          <div className="py-2">
            <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-white" />
            <p className="font-mono text-xs text-white">
              Compressing to WebP (~120KB) & uploading... {progress}%
            </p>
            <div className="mx-auto mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div>
            <CloudUpload className="mx-auto mb-2 h-7 w-7 text-white/60" />
            <p className="text-xs font-semibold text-white">
              Drag & drop multiple product photos, or click to browse
            </p>
            <p className="mt-1 font-mono text-[10px] text-white/45">
              Auto-compressed client-side to WebP (max 1600px, ~80–140KB) — fits
              10,000+ photos on Free Tier!
            </p>
          </div>
        )}
      </div>

      {/* Paste Image URL helper */}
      <div className="flex gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Or paste an existing Cloudinary / image URL..."
          className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-white/35 focus:outline-none"
        />
        <button
          type="button"
          onClick={addManualUrl}
          className="rounded-xl border border-white/15 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white hover:text-black"
        >
          Add URL
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* Compression Savings Log */}
      {logs.length > 0 && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
            WebP Compression Savings
          </p>
          <div className="space-y-1 font-mono text-[11px] text-white/80">
            {logs.map((l, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="truncate">{l.name}</span>
                <span className="shrink-0 text-emerald-400">
                  {l.stats} · {l.provider}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reorderable Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => (
            <div
              key={`${img.slice(0, 40)}-${idx}`}
              className={`group relative overflow-hidden rounded-xl border bg-black/50 ${
                idx === 0 ? "border-white" : "border-white/10"
              }`}
            >
              <div className="relative aspect-square">
                <Image
                  src={img}
                  alt={`Product photo ${idx + 1}`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>

              {idx === 0 && (
                <span className="absolute start-2 top-2 rounded-full bg-white px-2 py-0.5 font-mono text-[9px] font-black uppercase text-black">
                  COVER
                </span>
              )}

              <div className="flex items-center justify-between border-t border-white/10 bg-[#0b0b0f] p-1.5">
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, -1)}
                    title="Move left"
                    className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-25"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveImage(idx, 1)}
                    title="Move right"
                    className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-25"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex gap-1">
                  {idx !== 0 && (
                    <button
                      type="button"
                      onClick={() => setPrimaryCover(idx)}
                      title="Set as Primary Cover"
                      className="rounded p-1 text-amber-300 hover:bg-white/10"
                    >
                      <Star className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    title="Delete image"
                    className="rounded p-1 text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
