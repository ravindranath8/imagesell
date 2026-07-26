import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const imageId = searchParams.get("imageId");
    const email = searchParams.get("email");

    if (!imageId || !email) {
      return NextResponse.json({ success: true, purchased: false });
    }

    const customerEmail = String(email).trim().toLowerCase();

    try {
      // Find the user first
      const user = await prisma.user.findUnique({
        where: { email: customerEmail },
      });

      if (!user) {
        return NextResponse.json({ success: true, purchased: false });
      }

      // Check for a PAID order
      const order = await prisma.order.findFirst({
        where: {
          userId: user.id,
          imageId,
          paymentStatus: "PAID",
        },
      });

      if (order) {
        return NextResponse.json({
          success: true,
          purchased: true,
          orderId: order.id,
        });
      }
    } catch (dbError) {
      console.warn("Database query failed inside check-purchase, returning purchased: false:", dbError);
    }

    return NextResponse.json({ success: true, purchased: false });
  } catch (error) {
    console.error("General error checking purchase status:", error);
    return NextResponse.json({ success: true, purchased: false });
  }
}
