import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";
import { getImageById } from "@/lib/db-image-store";
import { getOrCreateJsonUser, createJsonOrder, updateJsonOrder } from "@/lib/json-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageId, email, name } = body;

    if (!imageId || !email) {
      return NextResponse.json(
        { success: false, error: "Image ID and Email are required." },
        { status: 400 }
      );
    }

    // 1. Fetch image (uses DB wrapper with built-in JSON fallback)
    const image = await getImageById(imageId);

    if (!image) {
      return NextResponse.json(
        { success: false, error: "Image not found." },
        { status: 404 }
      );
    }

    // 2. Find or create user
    const userEmail = String(email).trim().toLowerCase();
    const userName = String(name || "").trim();

    let user;
    let isDbOffline = false;

    try {
      user = await prisma.user.findUnique({
        where: { email: userEmail },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: userEmail,
            name: userName,
          },
        });
      } else if (userName && !user.name) {
        // Update name if it wasn't set previously
        user = await prisma.user.update({
          where: { id: user.id },
          data: { name: userName },
        });
      }
    } catch (dbError) {
      console.warn("Database connection failed inside create-order (User check), falling back to JSON database:", dbError);
      isDbOffline = true;
      user = await getOrCreateJsonUser(userEmail, userName);
    }

    // 3. Create a pending order in the database
    const orderAmount = image.price;
    let order;

    if (!isDbOffline) {
      try {
        order = await prisma.order.create({
          data: {
            userId: user.id,
            imageId: image.id,
            amount: orderAmount,
            paymentStatus: "PENDING",
          },
        });
      } catch (dbError) {
        console.warn("Database connection failed inside create-order (Order insert), falling back to JSON database:", dbError);
        isDbOffline = true;
        order = await createJsonOrder(user.id, image.id, orderAmount);
      }
    } else {
      order = await createJsonOrder(user.id, image.id, orderAmount);
    }

    // 4. Create order on Razorpay
    const amountInPaise = Math.round(orderAmount * 100);
    
    let razorpayOrder;
    try {
      razorpayOrder = await createRazorpayOrder(amountInPaise, order.id);
    } catch (razorpayError) {
      console.error("Razorpay order creation failed:", razorpayError);
      
      // Update order status to failed
      if (!isDbOffline) {
        try {
          await prisma.order.update({
            where: { id: order.id },
            data: { paymentStatus: "FAILED" },
          });
        } catch {
          await updateJsonOrder(order.id, { paymentStatus: "FAILED" });
        }
      } else {
        await updateJsonOrder(order.id, { paymentStatus: "FAILED" });
      }

      return NextResponse.json(
        { success: false, error: "Payment gateway integration failed." },
        { status: 502 }
      );
    }

    // 5. Update database order with the Razorpay Order ID
    if (!isDbOffline) {
      try {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            razorpayOrderId: razorpayOrder.id,
          },
        });
      } catch (dbError) {
        console.warn("Database connection failed inside create-order (Order update), updating JSON instead:", dbError);
        await updateJsonOrder(order.id, { razorpayOrderId: razorpayOrder.id });
      }
    } else {
      await updateJsonOrder(order.id, { razorpayOrderId: razorpayOrder.id });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "";

    return NextResponse.json({
      success: true,
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: "INR",
      keyId,
      customerName: user.name || "Customer",
      customerEmail: user.email,
      imageTitle: image.title,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error during order creation." },
      { status: 500 }
    );
  }
}
