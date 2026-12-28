"use client";

import type { ImageLoaderProps } from "next/image";

/**
 * Custom Next.js Image Loader — Zero Vercel Image Optimization Quota Burn.
 * - For Cloudinary URLs: injects f_auto,q_auto,c_limit,w_{width} directly into the CDN URL.
 * - For data URLs, local assets, or external URLs: passes through directly without hitting /_next/image.
 */
export default function cloudinaryLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  if (!src) return "";
  if (src.startsWith("data:") || src.startsWith("blob:") || src.startsWith("/")) {
    return src;
  }

  // Inject Cloudinary on-the-fly WebP/AVIF + responsive width transformations
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    const q = quality ? `q_${quality}` : "q_auto";
    const transform = `f_auto,${q},c_limit,w_${width}`;
    if (src.includes("/image/upload/f_auto")) {
      return src;
    }
    return src.replace("/image/upload/", `/image/upload/${transform}/`);
  }

  // Optimize Unsplash editorial images with native Unsplash width/format params
  if (src.includes("images.unsplash.com")) {
    const separator = src.includes("?") ? "&" : "?";
    return `${src}${separator}auto=format&fit=crop&w=${Math.min(width, 1600)}&q=${quality || 82}`;
  }

  return src;
}
