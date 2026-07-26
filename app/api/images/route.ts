import { NextRequest, NextResponse } from "next/server";
import { searchImages } from "@/lib/db-image-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const query = searchParams.get("search") ?? undefined;
    const category = searchParams.get("category") ?? undefined;

    const images = await searchImages(query, category);
    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error("Failed to read stored images:", error);
    return NextResponse.json(
      { success: false, images: [], error: "Unable to fetch images." },
      { status: 500 }
    );
  }
}
