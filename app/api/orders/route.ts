import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME } from "@/constants";
import { getJsonOrders, getJsonUsers, getJsonUserById } from "@/lib/json-db";
import { getImageById } from "@/lib/db-image-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // 1. Check if admin is logged in
    const cookieStore = await cookies();
    const session = cookieStore.get(AUTH_COOKIE_NAME);
    const isAdmin = session?.value === "authenticated";

    const { searchParams } = req.nextUrl;
    const email = searchParams.get("email");

    if (isAdmin) {
      try {
        // Admin sees ALL orders
        const orders = await prisma.order.findMany({
          include: {
            user: true,
            image: true,
          },
          orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ success: true, orders });
      } catch (dbError) {
        console.warn("Database failed to fetch admin orders, loading from JSON instead:", dbError);
        const jsonOrders = await getJsonOrders();
        
        // Populate user and image details from JSON
        const populatedOrders = await Promise.all(
          jsonOrders.map(async (order) => {
            const user = await getJsonUserById(order.userId);
            const image = await getImageById(order.imageId);
            return {
              ...order,
              user,
              image,
            };
          })
        );

        // Sort by date descending
        populatedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return NextResponse.json({ success: true, orders: populatedOrders });
      }
    }

    // Customer request - must provide email
    if (!email) {
      return NextResponse.json(
        { success: false, error: "Authentication or customer email is required." },
        { status: 401 }
      );
    }

    const customerEmail = String(email).trim().toLowerCase();

    try {
      const user = await prisma.user.findUnique({
        where: { email: customerEmail },
      });

      if (!user) {
        return NextResponse.json({ success: true, orders: [] });
      }

      // Customer sees their OWN orders
      const orders = await prisma.order.findMany({
        where: {
          userId: user.id,
        },
        include: {
          image: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ success: true, orders });
    } catch (dbError) {
      console.warn("Database failed to fetch customer orders, loading from JSON instead:", dbError);
      
      const jsonUsers = await getJsonUsers();
      const user = jsonUsers.find((u) => u.email === customerEmail);
      
      if (!user) {
        return NextResponse.json({ success: true, orders: [] });
      }

      const jsonOrders = await getJsonOrders();
      const userOrders = jsonOrders.filter((o) => o.userId === user.id);

      const populatedOrders = await Promise.all(
        userOrders.map(async (order) => {
          const image = await getImageById(order.imageId);
          return {
            ...order,
            image,
          };
        })
      );

      populatedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return NextResponse.json({ success: true, orders: populatedOrders });
    }
  } catch (error) {
    console.error("General error fetching orders:", error);
    return NextResponse.json({ success: true, orders: [] });
  }
}
