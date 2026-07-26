import { NextResponse } from "next/server";
import {
  isUploadFile,
  saveImageToUploads,
  validateImageUpload,
} from "@/lib/upload";
import { appendImageMetadata } from "@/lib/db-image-store";
import { IMAGE_CATEGORIES } from "@/constants";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const image = formData.get("image");
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const priceValue = String(formData.get("price") ?? "").trim();
    const price = Number(priceValue);
    const category = String(formData.get("category") ?? "Other").trim();
    const tagsRaw = String(formData.get("tags") ?? "").trim();

    // Parse comma-separated tags
    const tags = tagsRaw
      ? tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    // Validate required fields
    if (!image || !isUploadFile(image)) {
      return NextResponse.json(
        { success: false, error: "Please upload a valid image file." },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { success: false, error: "Please provide a title for the image." },
        { status: 400 }
      );
    }

    if (!priceValue || Number.isNaN(price) || price <= 0) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid price." },
        { status: 400 }
      );
    }

    if (
      category &&
      !IMAGE_CATEGORIES.includes(category as (typeof IMAGE_CATEGORIES)[number])
    ) {
      return NextResponse.json(
        { success: false, error: "Please select a valid category." },
        { status: 400 }
      );
    }

    const validationError = validateImageUpload(image);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const filename = await saveImageToUploads(image);
    const imageUrl = `/uploads/${filename}`;
    const uploadDate = new Date().toISOString();

    const metadata = await appendImageMetadata({
      title,
      description,
      price,
      category,
      tags,
      imageUrl,
      uploadDate,
    });

    return NextResponse.json({ success: true, imageUrl, metadata });
  } catch (error) {
    console.error("Image upload failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to upload image. Please try again later.",
      },
      { status: 500 }
    );
  }
}
