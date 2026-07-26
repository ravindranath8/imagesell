// ─── Database-backed Image Store with JSON Fallback ───────────
// Reads/writes from PostgreSQL via Prisma. If the database connection
// fails (e.g. database credentials are not configured or DB is down),
// it automatically falls back to the JSON file store to prevent crashes.

import { prisma } from "@/lib/prisma";
import * as jsonStore from "./image-store";
import type { StoredImage, ImageCreateInput, ImageUpdateInput } from "@/types";

// ─── Helpers ─────────────────────────────────────────────────

function toStoredImage(row: {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  imageUrl: string;
  uploadDate: Date;
}): StoredImage {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    price: row.price,
    category: row.category ?? "Other",
    tags: row.tags ?? [],
    imageUrl: row.imageUrl,
    uploadDate: row.uploadDate.toISOString(),
  };
}

// ─── Read ────────────────────────────────────────────────────

export async function getAllImages(): Promise<StoredImage[]> {
  try {
    const rows = await prisma.image.findMany({
      orderBy: { uploadDate: "desc" },
    });
    return rows.map(toStoredImage);
  } catch (error) {
    console.warn("Database connection failed. Falling back to JSON store.");
    return jsonStore.getAllImages();
  }
}

export async function getImageById(id: string): Promise<StoredImage | null> {
  try {
    const row = await prisma.image.findUnique({ where: { id } });
    return row ? toStoredImage(row) : null;
  } catch (error) {
    console.warn(`Database connection failed on getImageById for ID: ${id}. Falling back to JSON store.`);
    return jsonStore.getImageById(id);
  }
}

// ─── Search & filter ─────────────────────────────────────────

export async function searchImages(
  query?: string,
  category?: string
): Promise<StoredImage[]> {
  try {
    const where: Record<string, any> = {};

    if (category && category !== "All") {
      where.category = { equals: category, mode: "insensitive" };
    }

    if (query) {
      const q = query.toLowerCase();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { tags: { has: q } },
      ];
    }

    const rows = await prisma.image.findMany({
      where,
      orderBy: { uploadDate: "desc" },
    });
    return rows.map(toStoredImage);
  } catch (error) {
    console.warn("Database connection failed on searchImages. Falling back to JSON store.");
    return jsonStore.searchImages(query, category);
  }
}

export async function getRelatedImages(
  currentId: string,
  category: string,
  limit = 4
): Promise<StoredImage[]> {
  try {
    const rows = await prisma.image.findMany({
      where: {
        id: { not: currentId },
        category,
      },
      take: limit,
      orderBy: { uploadDate: "desc" },
    });
    return rows.map(toStoredImage);
  } catch (error) {
    console.warn("Database connection failed on getRelatedImages. Falling back to JSON store.");
    return jsonStore.getRelatedImages(currentId, category, limit);
  }
}

export async function getCategories(): Promise<
  { name: string; count: number }[]
> {
  try {
    const rows = await prisma.image.groupBy({
      by: ["category"],
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    });

    return rows.map((r: any) => ({
      name: r.category || "Other",
      count: r._count.id,
    }));
  } catch (error) {
    console.warn("Database connection failed on getCategories. Falling back to JSON store.");
    return jsonStore.getCategories();
  }
}

// ─── Create ──────────────────────────────────────────────────

export async function appendImageMetadata(
  data: ImageCreateInput
): Promise<StoredImage> {
  try {
    const row = await prisma.image.create({
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category,
        tags: data.tags,
        imageUrl: data.imageUrl,
        uploadDate: data.uploadDate ? new Date(data.uploadDate) : new Date(),
      },
    });
    return toStoredImage(row);
  } catch (error) {
    console.warn("Database connection failed on appendImageMetadata. Falling back to JSON store.");
    return jsonStore.appendImageMetadata(data);
  }
}

// ─── Update ──────────────────────────────────────────────────

export async function updateImageById(
  id: string,
  data: ImageUpdateInput
): Promise<StoredImage | null> {
  try {
    const row = await prisma.image.update({
      where: { id },
      data,
    });
    return toStoredImage(row);
  } catch (error) {
    console.warn(`Database connection failed on updateImageById for ID: ${id}. Falling back to JSON store.`);
    return jsonStore.updateImageById(id, data);
  }
}

// ─── Delete ──────────────────────────────────────────────────

export async function deleteImageById(id: string): Promise<boolean> {
  try {
    await prisma.image.delete({ where: { id } });
    return true;
  } catch (error) {
    console.warn(`Database connection failed on deleteImageById for ID: ${id}. Falling back to JSON store.`);
    return jsonStore.deleteImageById(id);
  }
}
