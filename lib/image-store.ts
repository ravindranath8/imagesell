import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import type { StoredImage, ImageCreateInput, ImageUpdateInput } from "@/types";

const storageDir = path.join(process.cwd(), "data");
const storageFile = path.join(storageDir, "images.json");

async function ensureStorage() {
  await fs.mkdir(storageDir, { recursive: true });
  try {
    await fs.access(storageFile);
  } catch {
    await fs.writeFile(storageFile, JSON.stringify([], null, 2), "utf-8");
  }
}

// ─── Read ────────────────────────────────────────────────────

export async function getAllImages(): Promise<StoredImage[]> {
  await ensureStorage();
  const content = await fs.readFile(storageFile, "utf-8");
  const images = JSON.parse(content) as StoredImage[];
  return images.map((img) => ({
    id: img.id,
    title: img.title,
    price: img.price,
    imageUrl: img.imageUrl,
    uploadDate: img.uploadDate,
    description: img.description ?? "",
    category: img.category ?? "Other",
    tags: img.tags ?? [],
  }));
}

export async function getImageById(id: string): Promise<StoredImage | null> {
  const images = await getAllImages();
  return images.find((image) => image.id === id) ?? null;
}

// ─── Search & filter ─────────────────────────────────────────

export async function searchImages(
  query?: string,
  category?: string
): Promise<StoredImage[]> {
  let images = await getAllImages();

  if (category && category !== "All") {
    images = images.filter(
      (img) => img.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (query) {
    const q = query.toLowerCase();
    images = images.filter(
      (img) =>
        img.title.toLowerCase().includes(q) ||
        img.description.toLowerCase().includes(q) ||
        img.category.toLowerCase().includes(q) ||
        img.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  return images;
}

export async function getRelatedImages(
  currentId: string,
  category: string,
  limit = 4
): Promise<StoredImage[]> {
  const images = await getAllImages();
  return images
    .filter((img) => img.id !== currentId && img.category === category)
    .slice(0, limit);
}

export async function getCategories(): Promise<
  { name: string; count: number }[]
> {
  const images = await getAllImages();
  const map = new Map<string, number>();
  for (const img of images) {
    const cat = img.category || "Other";
    map.set(cat, (map.get(cat) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

// ─── Create ──────────────────────────────────────────────────

export async function appendImageMetadata(
  data: ImageCreateInput
): Promise<StoredImage> {
  const images = await getAllImages();
  const newImage: StoredImage = {
    id: randomUUID(),
    ...data,
  };
  images.unshift(newImage);
  await fs.writeFile(storageFile, JSON.stringify(images, null, 2), "utf-8");
  return newImage;
}

// ─── Update ──────────────────────────────────────────────────

export async function updateImageById(
  id: string,
  data: ImageUpdateInput
): Promise<StoredImage | null> {
  const images = await getAllImages();
  const index = images.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updatedImage: StoredImage = { ...images[index], ...data };
  images[index] = updatedImage;
  await fs.writeFile(storageFile, JSON.stringify(images, null, 2), "utf-8");
  return updatedImage;
}

// ─── Delete ──────────────────────────────────────────────────

export async function deleteImageById(id: string): Promise<boolean> {
  const images = await getAllImages();
  const index = images.findIndex((item) => item.id === id);
  if (index === -1) return false;

  const [deleted] = images.splice(index, 1);
  await fs.writeFile(storageFile, JSON.stringify(images, null, 2), "utf-8");

  // Delete the physical file
  const filePath = path.join(
    process.cwd(),
    "public",
    deleted.imageUrl.replace(/^\//, "")
  );
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore missing file
  }

  return true;
}
