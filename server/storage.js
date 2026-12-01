import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");
const MEDIA_BUCKET = process.env.SUPABASE_MEDIA_BUCKET || "portfolio-media";
const CV_BUCKET = process.env.SUPABASE_CV_BUCKET || "portfolio-cv";

let supabaseClient = null;

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(url, key, { auth: { persistSession: false } });
  }
  return supabaseClient;
}

export function getStorageMode() {
  return getSupabaseClient() ? "supabase" : "local";
}

function sanitizeFilename(originalName, fallbackExt) {
  const ext = path.extname(originalName || "").toLowerCase() || fallbackExt;
  const base = path
    .basename(originalName || "file", ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "file";
  const unique = crypto.randomBytes(6).toString("hex");
  return `${base}-${unique}${ext}`;
}

async function ensureSupabaseBucket(supabase, bucketName) {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) return;
  const exists = buckets?.some((b) => b.name === bucketName);
  if (!exists) {
    await supabase.storage.createBucket(bucketName, { public: true });
  }
}

export async function uploadFile(file, kind = "media", folder = "general") {
  if (!file || !file.buffer) {
    throw new Error("No file buffer provided.");
  }

  const bucket = kind === "cv" ? CV_BUCKET : MEDIA_BUCKET;
  const fallbackExt = kind === "cv" ? ".pdf" : ".png";
  const filename = sanitizeFilename(file.originalname, fallbackExt);
  const objectPath = `${folder}/${filename}`;

  const supabase = getSupabaseClient();
  if (supabase) {
    await ensureSupabaseBucket(supabase, bucket);
    const { error } = await supabase.storage
      .from(bucket)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase storage upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
    return {
      url: data.publicUrl,
      filename: file.originalname || filename,
      storagePath: objectPath,
    };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "File uploads on Vercel require SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables."
    );
  }

  const dir = path.join(UPLOADS_ROOT, kind, folder);
  await fs.mkdir(dir, { recursive: true });
  const targetPath = path.join(dir, filename);
  await fs.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${kind}/${folder}/${filename}`,
    filename: file.originalname || filename,
    storagePath: `/uploads/${kind}/${folder}/${filename}`,
  };
}

export async function deleteStoredFile(fileUrl, kind = "media") {
  if (!fileUrl || typeof fileUrl !== "string") return;

  const supabase = getSupabaseClient();
  if (supabase && fileUrl.includes("/storage/v1/object/public/")) {
    const bucket = kind === "cv" ? CV_BUCKET : MEDIA_BUCKET;
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = fileUrl.indexOf(marker);
    if (idx !== -1) {
      const objectPath = decodeURIComponent(fileUrl.slice(idx + marker.length));
      await supabase.storage.from(bucket).remove([objectPath]).catch(() => {});
    }
    return;
  }

  if (fileUrl.startsWith("/uploads/")) {
    const relative = fileUrl.replace(/^\/uploads\//, "");
    const resolved = path.resolve(UPLOADS_ROOT, relative);
    if (resolved.startsWith(UPLOADS_ROOT)) {
      await fs.unlink(resolved).catch(() => {});
    }
  }
}

export function getLocalFilePathFromUrl(fileUrl) {
  if (!fileUrl || !fileUrl.startsWith("/uploads/")) return null;
  const relative = fileUrl.replace(/^\/uploads\//, "");
  const resolved = path.resolve(UPLOADS_ROOT, relative);
  if (!resolved.startsWith(UPLOADS_ROOT)) return null;
  return resolved;
}
