import crypto from "node:crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!apiSecret || !apiKey || !cloudName) {
    return NextResponse.json(
      { error: "Cloudinary signed upload is not configured on the server." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    folder?: string;
  };
  const timestamp = Math.round(Date.now() / 1000);
  const folder = body.folder || "seenfor-eg";

  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(`${paramsToSign}${apiSecret}`)
    .digest("hex");

  return NextResponse.json({
    signature,
    timestamp,
    apiKey,
    cloudName,
    folder,
  });
}
