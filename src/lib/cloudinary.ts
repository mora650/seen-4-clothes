import imageCompression from "browser-image-compression";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export interface UploadResult {
  url: string;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  provider: "cloudinary" | "supabase-cdn" | "local-webp";
}

export interface CloudUploadOverride {
  cloudName?: string;
  uploadPreset?: string;
}

export function isCloudinaryConfigured(override?: CloudUploadOverride): boolean {
  return Boolean(
    (override?.cloudName || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
      (override?.uploadPreset ||
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET)
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getOptimizedUrl(src: string, width = 900): string {
  if (!src) return "";
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    if (src.includes("/image/upload/f_auto")) return src;
    return src.replace(
      "/image/upload/",
      `/image/upload/f_auto,q_auto,c_limit,w_${width}/`
    );
  }
  return src;
}

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * 3-Tier Zero-Cost Cloud Image Pipeline:
 * 1. Always compresses photo client-side to lightweight WebP (~80-140KB, max 1600px).
 * 2. Tier 1: Uploads to Cloudinary Free CDN if configured (env or Admin CMS).
 * 3. Tier 2: Uploads to live Supabase Cloud Storage CDN (`seen-products` public bucket).
 * 4. Tier 3: Falls back to compressed local WebP preview.
 */
export async function compressAndUploadImage(
  file: File,
  onProgress?: (percent: number) => void,
  override?: CloudUploadOverride
): Promise<UploadResult> {
  const originalSize = file.size;
  onProgress?.(10);

  let compressedFile: File | Blob = file;
  try {
    compressedFile = await imageCompression(file, {
      maxSizeMB: 0.14,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
      fileType: "image/webp",
      initialQuality: 0.84,
      onProgress: (p) => onProgress?.(Math.min(60, Math.round(10 + p * 0.5))),
    });
  } catch {
    compressedFile = file;
  }

  const compressedSize = compressedFile.size;
  const savedPercent =
    originalSize > 0
      ? Math.max(
          0,
          Math.round(((originalSize - compressedSize) / originalSize) * 100)
        )
      : 0;

  onProgress?.(70);

  // Tier 1: Cloudinary Free CDN
  const cloudName =
    override?.cloudName || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset =
    override?.uploadPreset || process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const formData = new FormData();
    formData.append("file", compressedFile, `${Date.now()}.webp`);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", "seenfor-eg");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData }
    );

    if (response.ok) {
      const data = (await response.json()) as { secure_url: string };
      onProgress?.(100);
      return {
        url: getOptimizedUrl(data.secure_url, 1200),
        originalSize,
        compressedSize,
        savedPercent,
        provider: "cloudinary",
      };
    }
  }

  // Tier 2: Live Supabase Cloud Storage CDN (`seen-products` bucket)
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
      const { error } = await supabase.storage
        .from("seen-products")
        .upload(filePath, compressedFile, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        });

      if (!error) {
        const { data } = supabase.storage
          .from("seen-products")
          .getPublicUrl(filePath);
        onProgress?.(100);
        return {
          url: data.publicUrl,
          originalSize,
          compressedSize,
          savedPercent,
          provider: "supabase-cdn",
        };
      }
    }
  }

  // Tier 3: Local WebP Fallback
  const dataUrl = await fileToDataUrl(compressedFile);
  onProgress?.(100);

  return {
    url: dataUrl,
    originalSize,
    compressedSize,
    savedPercent,
    provider: "local-webp",
  };
}
