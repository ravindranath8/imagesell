// ─── Razorpay Server Utilities ────────────────────────────────
// Initializes the Razorpay SDK and provides helper functions
// for creating orders and verifying payment signatures.
// This file must ONLY be used on the server — it accesses the
// RAZORPAY_KEY_SECRET which must never be exposed to the client.

import Razorpay from "razorpay";
import crypto from "crypto";

// ─── Razorpay Instance ───────────────────────────────────────

let razorpayInstance: Razorpay | null = null;

function getRazorpayInstance(): Razorpay {
  if (!razorpayInstance) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error(
        "Missing Razorpay credentials. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env.local file."
      );
    }

    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
}

// ─── Create Order ────────────────────────────────────────────

export async function createRazorpayOrder(
  amountInPaise: number,
  receipt: string
) {
  const razorpay = getRazorpayInstance();

  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt,
  });

  return order;
}

// ─── Verify Payment Signature ────────────────────────────────
// Uses HMAC-SHA256 to verify the payment signature returned by
// Razorpay Checkout. This ensures the payment callback is
// authentic and hasn't been tampered with.

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    throw new Error("Missing RAZORPAY_KEY_SECRET environment variable.");
  }

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(body)
    .digest("hex");

  return expectedSignature === razorpaySignature;
}
