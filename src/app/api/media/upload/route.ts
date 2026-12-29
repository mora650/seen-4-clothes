import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { createClient } from "@supabase/supabase-js";

type ServerMediaProvider = "cloudflare-r2" | "vercel-blob" | "none";

const ALLOWED_MIME_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
]);

const MAX_PRODUCT_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_RECEIPT_BYTES = 1_200_000; // 1.2 MB

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
}

function getR2Config(): R2Config | null {
  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME?.trim();
  const publicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.trim();

  if (accountId && accessKeyId && secretAccessKey && bucketName && publicUrl) {
    return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl };
  }
  return null;
}

function getActiveServerProvider(): ServerMediaProvider {
  if (getR2Config()) return "cloudflare-r2";
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) return "vercel-blob";
  return "none";
}

function detectVerifiedImageExtension(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return ".webp";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return ".jpg";
  }

  // PNG: 89 50 4E 47
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return ".png";
  }

  // AVIF / ISO BMFF: "ftyp" at offset 4..7
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return ".avif";
  }

  return null;
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

/**
 * Zero-dependency AWS SigV4 PUT to Cloudflare R2 S3-compatible API.
 */
async function uploadToCloudflareR2(
  config: R2Config,
  objectKey: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const encodedKey = objectKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const canonicalUri = `/${encodeURIComponent(config.bucketName)}/${encodedKey}`;
  const url = `https://${host}${canonicalUri}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const payloadHash = sha256Hex(body);
  const cacheControl = "public, max-age=31536000, immutable";

  const canonicalHeaders =
    `cache-control:${cacheControl}\n` +
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;

  const signedHeaders =
    "cache-control;content-type;host;x-amz-content-sha256;x-amz-date";

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Cache-Control": cacheControl,
      "Content-Type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    },
    body: new Uint8Array(body),
  });

  if (!res.ok) {
    throw new Error(`Cloudflare R2 upload failed (${res.status})`);
  }

  return `${config.publicUrl.replace(/\/+$/, "")}/${objectKey}`;
}

async function verifyAdminBearerToken(authHeader: string | null): Promise<{
  ok: boolean;
  status: 401 | 403;
  error: string;
}> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Admin authentication required." };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return { ok: false, status: 401, error: "Missing bearer token." };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return { ok: false, status: 403, error: "Auth backend unavailable." };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: userRes, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userRes?.user) {
    return { ok: false, status: 401, error: "Invalid or expired session." };
  }

  const { data: isAdmin, error: rpcErr } =
    await supabase.rpc("verify_seen_admin");
  if (rpcErr || !isAdmin) {
    return { ok: false, status: 403, error: "Admin access required." };
  }

  return { ok: true, status: 401, error: "" };
}

export async function GET() {
  const provider = getActiveServerProvider();
  return NextResponse.json(
    {
      available: provider !== "none",
      provider,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  const provider = getActiveServerProvider();
  if (provider === "none") {
    return NextResponse.json(
      { error: "No server media store configured" },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const rawScope = String(formData.get("scope") || "product").toLowerCase();
  const scope: "product" | "receipt" =
    rawScope === "receipt" ? "receipt" : "product";

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Image file is required." },
      { status: 400 }
    );
  }

  // Authorize admin for product uploads
  if (scope !== "receipt") {
    const auth = await verifyAdminBearerToken(
      request.headers.get("authorization")
    );
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported image format. Use WebP, JPEG, PNG, or AVIF." },
      { status: 400 }
    );
  }

  const maxBytes =
    scope === "receipt" ? MAX_RECEIPT_BYTES : MAX_PRODUCT_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    return NextResponse.json(
      { error: `Image exceeds ${Math.round(maxBytes / 1024)}KB limit.` },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = detectVerifiedImageExtension(bytes);
  if (!ext) {
    return NextResponse.json(
      { error: "File content does not match a valid image signature." },
      { status: 400 }
    );
  }

  const folder = scope === "receipt" ? "receipts" : "products";
  const objectKey = `seenfor-eg/${folder}/${Date.now()}-${crypto
    .randomUUID()
    .slice(0, 8)}${ext}`;

  try {
    const r2Config = getR2Config();
    if (r2Config) {
      const url = await uploadToCloudflareR2(
        r2Config,
        objectKey,
        Buffer.from(bytes),
        file.type
      );
      return NextResponse.json(
        { url, provider: "cloudflare-r2" as const },
        { status: 200 }
      );
    }

    const blob = await put(objectKey, Buffer.from(bytes), {
      access: "public",
      addRandomSuffix: false,
      cacheControlMaxAge: 31536000,
      contentType: file.type,
    });

    return NextResponse.json(
      { url: blob.url, provider: "vercel-blob" as const },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Cloud media upload failed.",
      },
      { status: 500 }
    );
  }
}
