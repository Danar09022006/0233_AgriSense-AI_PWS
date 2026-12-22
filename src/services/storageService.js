import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import env from "../config/env.js";
import { AppError } from "../utils/errors.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const LOCAL_UPLOAD_DIR = env.isVercel
  ? path.join(os.tmpdir(), "agrisense-uploads")
  : path.resolve(__dirname, "../../uploads");

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

/**
 * Stores an uploaded Multer file buffer into Supabase Cloud Storage (if configured)
 * or into the local/ephemeral uploads directory served at `/uploads/<filename>`.
 */
export async function storeUploadedImage(file, req) {
  if (!file || !file.buffer) {
    throw new AppError("Image file is required", 400);
  }

  const ext = MIME_TO_EXT[file.mimetype] || path.extname(file.originalname || "") || ".jpg";
  const uniqueName = `plant_${Date.now()}_${crypto.randomUUID().slice(0, 8)}${ext}`;

  // 1. Cloud Storage mode (Supabase Storage REST API)
  if (env.storage.supabaseUrl && env.storage.supabaseKey) {
    const baseUrl = env.storage.supabaseUrl.replace(/\/+$/, "");
    const bucket = encodeURIComponent(env.storage.supabaseBucket);
    const objectPath = `plants/${uniqueName}`;
    const uploadUrl = `${baseUrl}/storage/v1/object/${bucket}/${objectPath}`;

    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.storage.supabaseKey}`,
        apikey: env.storage.supabaseKey,
        "Content-Type": file.mimetype,
        "x-upsert": "true",
      },
      body: file.buffer,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "Unknown storage error");
      throw new AppError(`Failed to upload image to Supabase Storage: ${errText}`, 502);
    }

    return {
      filename: uniqueName,
      storage: "supabase",
      url: `${baseUrl}/storage/v1/object/public/${bucket}/${objectPath}`,
    };
  }

  // 2. Local / Serverless fallback storage served via `/uploads/<filename>`
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const targetPath = path.join(LOCAL_UPLOAD_DIR, uniqueName);
  await fs.writeFile(targetPath, file.buffer);

  const protocol = req?.headers?.["x-forwarded-proto"] || req?.protocol || "http";
  const host = req?.get ? req.get("host") : null;
  const publicPath = `/uploads/${uniqueName}`;

  return {
    filename: uniqueName,
    storage: env.isVercel ? "ephemeral" : "local",
    url: host ? `${protocol}://${host}${publicPath}` : publicPath,
    path: publicPath,
  };
}
