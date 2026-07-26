import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/constants";

// ─── Type guard ──────────────────────────────────────────────

export function isUploadFile(value: unknown): value is {
  name: string;
  type: string;
  size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
} {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Record<string, unknown>).name === "string" &&
    typeof (value as Record<string, unknown>).type === "string" &&
    typeof (value as Record<string, unknown>).size === "number" &&
    typeof (value as Record<string, unknown>).arrayBuffer === "function"
  );
}

// ─── Validation ──────────────────────────────────────────────

export function validateImageUpload(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  if (
    !ALLOWED_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
    )
  ) {
    return "Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }

  return null;
}

// ─── File name ───────────────────────────────────────────────

export function getUploadFileName(originalName: string) {
  const extension = path.extname(originalName).toLowerCase() || ".jpg";
  return `${Date.now()}-${randomUUID()}${extension}`;
}

// ─── Save ────────────────────────────────────────────────────

export async function saveImageToUploads(file: {
  name: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}) {
  const uploadsPath = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadsPath, { recursive: true });

  const filename = getUploadFileName(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadsPath, filename), buffer);

  return filename;
}

// ─── Delete ──────────────────────────────────────────────────

export async function deleteUploadedFile(imageUrl: string): Promise<void> {
  const filePath = path.join(
    process.cwd(),
    "public",
    imageUrl.replace(/^\//, "")
  );
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore missing file
  }
}
