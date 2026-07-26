import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME } from "@/constants";
import { getJsonPayments, getJsonOrderById, getJsonUserById } from "@/lib/json-db";
import { getImageById } from "@/lib/db-image-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // Check if admin is logged in
    const cookieStore = await cookies();
    const session = cookieStore.get(AUTH_COOKIE_NAME);
    const isAdmin = session?.value === "authenticated";

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 401 }
      );
    }

    try {
      // Fetch all payment logs with deep relations
      const payments = await prisma.payment.findMany({
        include: {
          order: {
            include: {
              user: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ success: true, payments });
    } catch (dbError) {
      console.warn("Database failed to fetch payment logs, loading from JSON instead:", dbError);
      
      const jsonPayments = await getJsonPayments();
      
      const populatedPayments = await Promise.all(
        jsonPayments.map(async (payment) => {
          const order = await getJsonOrderById(payment.orderId);
          let populatedOrder = null;
          
          if (order) {
            const user = await getJsonUserById(order.userId);
            const image = await getImageById(order.imageId);
            populatedOrder = {
              ...order,
              user,
              image,
            };
          }
          
          return {
            ...payment,
            order: populatedOrder,
          };
        })
      );

      populatedPayments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return NextResponse.json({ success: true, payments: populatedPayments });
    }
  } catch (error) {
    console.error("General error fetching payment logs:", error);
    return NextResponse.json({ success: true, payments: [] });
  }
}
