import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs/promises";
import path from "path";
import { getImageById } from "@/lib/db-image-store";
import { getJsonUserByEmail, getJsonOrders } from "@/lib/json-db";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ imageId: string }> }
) {
  try {
    const { imageId } = await context.params;
    const { searchParams } = req.nextUrl;
    const email = searchParams.get("email");

    if (!imageId || !email) {
      return NextResponse.json(
        { success: false, error: "Image ID and customer email are required." },
        { status: 400 }
      );
    }

    const customerEmail = String(email).trim().toLowerCase();
    let user = null;
    let order = null;
    let isDbOffline = false;

    // 1. Find user & verify PAID order exists
    try {
      user = await prisma.user.findUnique({
        where: { email: customerEmail },
      });

      if (user) {
        order = await prisma.order.findFirst({
          where: {
            userId: user.id,
            imageId,
            paymentStatus: "PAID",
          },
        });
      }
    } catch (dbError) {
      console.warn("Database connection failed inside secure download (Order query), checking JSON instead:", dbError);
      isDbOffline = true;
    }

    // Fallback to JSON lookup if database is offline
    if (isDbOffline) {
      user = await getJsonUserByEmail(customerEmail);
      if (user) {
        const jsonOrders = await getJsonOrders();
        order = jsonOrders.find(
          (o) => o.userId === user!.id && o.imageId === imageId && o.paymentStatus === "PAID"
        ) || null;
      }
    }

    if (!user || !order) {
      return NextResponse.json(
        { success: false, error: "Access denied. No active purchase found for this image." },
        { status: 403 }
      );
    }

    // 2. Fetch image details to locate file (uses DB wrapper with fallback)
    const image = await getImageById(imageId);

    if (!image) {
      return NextResponse.json(
        { success: false, error: "Associated image record not found." },
        { status: 404 }
      );
    }

    // 3. Resolve absolute file path on disk
    const cleanImageUrl = image.imageUrl.replace(/^\//, "");
    const filePath = path.join(process.cwd(), "public", cleanImageUrl);

    try {
      await fs.access(filePath);
    } catch {
      console.error("Physical image file not found on disk:", filePath);
      return NextResponse.json(
        { success: false, error: "Original image file could not be found on server." },
        { status: 404 }
      );
    }

    // 4. Read file and determine filename & type
    const fileBuffer = await fs.readFile(filePath);
    const fileExtension = path.extname(filePath).toLowerCase();
    
    // Set appropriate content type
    let contentType = "application/octet-stream";
    if (fileExtension === ".jpg" || fileExtension === ".jpeg") {
      contentType = "image/jpeg";
    } else if (fileExtension === ".png") {
      contentType = "image/png";
    } else if (fileExtension === ".webp") {
      contentType = "image/webp";
    }

    // Create readable download filename
    const sanitizedTitle = image.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const downloadFilename = `${sanitizedTitle}${fileExtension}`;

    // Return the image as a download stream
    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${downloadFilename}"`,
        "Content-Length": fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error downloading file:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while downloading the file." },
      { status: 500 }
    );
  }
}
