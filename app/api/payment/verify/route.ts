import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { getJsonOrderById, createJsonPayment, updateJsonOrder } from "@/lib/json-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return NextResponse.json(
        { success: false, error: "Missing required verification parameters." },
        { status: 400 }
      );
    }

    // 1. Verify signature
    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      // Update order status to FAILED in the database
      try {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: "FAILED",
            razorpayPaymentId: razorpay_payment_id,
          },
        });
      } catch {
        await updateJsonOrder(orderId, {
          paymentStatus: "FAILED",
          razorpayPaymentId: razorpay_payment_id,
        });
      }

      return NextResponse.json(
        { success: false, error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // 2. Fetch order to get the amount
    let order;
    let isDbOffline = false;

    try {
      order = await prisma.order.findUnique({
        where: { id: orderId },
      });
    } catch (dbError) {
      console.warn("Database connection failed inside verify-payment (order check), querying JSON instead:", dbError);
      isDbOffline = true;
      order = await getJsonOrderById(orderId);
    }

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found in database." },
        { status: 404 }
      );
    }

    // Check if order is already paid
    if (order.paymentStatus === "PAID") {
      return NextResponse.json({
        success: true,
        orderId: order.id,
        message: "Payment already verified and logged.",
      });
    }

    // 3. Create Payment record and update Order in a transaction
    if (!isDbOffline) {
      try {
        const result = await prisma.$transaction(async (tx: any) => {
          // Create local payment record
          const payment = await tx.payment.create({
            data: {
              orderId: order.id,
              razorpayPaymentId: razorpay_payment_id,
              razorpayOrderId: razorpay_order_id,
              razorpaySignature: razorpay_signature,
              amount: order.amount,
              currency: "INR",
              method: "online",
            },
          });

          // Update order with paid status and link to the payment record
          const updatedOrder = await tx.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: "PAID",
              razorpayPaymentId: razorpay_payment_id,
              paymentId: payment.id,
            },
          });

          return { order: updatedOrder, payment };
        });

        return NextResponse.json({
          success: true,
          orderId: result.order.id,
          paymentId: result.payment.id,
        });
      } catch (dbTxError) {
        console.warn("Database transaction failed inside verify-payment, falling back to JSON:", dbTxError);
        isDbOffline = true;
      }
    }

    // Fallback block if database is offline/errored
    if (isDbOffline) {
      const payment = await createJsonPayment(
        order.id,
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        order.amount
      );

      await updateJsonOrder(order.id, {
        paymentStatus: "PAID",
        razorpayPaymentId: razorpay_payment_id,
        paymentId: payment.id,
      });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        paymentId: payment.id,
      });
    }
  } catch (error) {
    console.error("Error during payment verification:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error during verification." },
      { status: 500 }
    );
  }
}
