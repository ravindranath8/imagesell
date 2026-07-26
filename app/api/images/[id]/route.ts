import { NextResponse } from "next/server";
import {
  deleteImageById,
  getImageById,
  updateImageById,
} from "@/lib/db-image-store";
import {
  isUploadFile,
  saveImageToUploads,
  validateImageUpload,
  deleteUploadedFile,
} from "@/lib/upload";
import { IMAGE_CATEGORIES } from "@/constants";

export const runtime = "nodejs";

// ─── GET single image ────────────────────────────────────────

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Image ID is required." },
        { status: 400 }
      );
    }

    const image = await getImageById(id);
    if (!image) {
      return NextResponse.json(
        { success: false, error: "Image not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, image });
  } catch (error) {
    console.error("Error fetching image:", error);
    return NextResponse.json(
      { success: false, error: "Unable to fetch image." },
      { status: 500 }
    );
  }
}

// ─── PATCH – update image (FormData to support image replacement) ─

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Image ID is required." },
        { status: 400 }
      );
    }

    const existing = await getImageById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Image not found." },
        { status: 404 }
      );
    }

    const contentType = req.headers.get("content-type") ?? "";
    let title: string | undefined;
    let description: string | undefined;
    let price: number | undefined;
    let category: string | undefined;
    let tags: string[] | undefined;
    let newImageUrl: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      // FormData request (supports image replacement)
      const formData = await req.formData();

      const rawTitle = formData.get("title");
      if (rawTitle !== null) title = String(rawTitle).trim();

      const rawDescription = formData.get("description");
      if (rawDescription !== null) description = String(rawDescription).trim();

      const rawPrice = formData.get("price");
      if (rawPrice !== null) price = Number(rawPrice);

      const rawCategory = formData.get("category");
      if (rawCategory !== null) category = String(rawCategory).trim();

      const rawTags = formData.get("tags");
      if (rawTags !== null) {
        tags = String(rawTags)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
      }

      const imageFile = formData.get("image");
      if (imageFile && isUploadFile(imageFile) && imageFile.size > 0) {
        const validationError = validateImageUpload(imageFile);
        if (validationError) {
          return NextResponse.json(
            { success: false, error: validationError },
            { status: 400 }
          );
        }

        // Delete old file
        await deleteUploadedFile(existing.imageUrl);
        // Save new file
        const filename = await saveImageToUploads(imageFile);
        newImageUrl = `/uploads/${filename}`;
      }
    } else {
      // JSON request (backward-compatible)
      const body = await req.json();
      if (typeof body.title === "string") title = body.title.trim();
      if (typeof body.description === "string")
        description = body.description.trim();
      if (typeof body.price === "number") price = body.price;
      if (typeof body.category === "string") category = body.category.trim();
      if (Array.isArray(body.tags)) tags = body.tags;
    }

    // Validate
    if (title !== undefined && !title) {
      return NextResponse.json(
        { success: false, error: "Please provide a title." },
        { status: 400 }
      );
    }

    if (price !== undefined && (Number.isNaN(price) || price <= 0)) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid price." },
        { status: 400 }
      );
    }

    if (
      category !== undefined &&
      !IMAGE_CATEGORIES.includes(
        category as (typeof IMAGE_CATEGORIES)[number]
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Please select a valid category." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = tags;
    if (newImageUrl !== undefined) updateData.imageUrl = newImageUrl;

    const updatedImage = await updateImageById(id, updateData);
    if (!updatedImage) {
      return NextResponse.json(
        { success: false, error: "Image not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, image: updatedImage });
  } catch (error) {
    console.error("Error updating image:", error);
    return NextResponse.json(
      { success: false, error: "Unable to update image." },
      { status: 500 }
    );
  }
}

// ─── DELETE ──────────────────────────────────────────────────

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Image ID is required." },
        { status: 400 }
      );
    }

    const deleted = await deleteImageById(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Image not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { success: false, error: "Unable to delete image." },
      { status: 500 }
    );
  }
}
