"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import CheckoutForm from "@/components/payment/CheckoutForm";
import RazorpayCheckout from "@/components/payment/RazorpayCheckout";
import type { CreateOrderResponse, VerifyPaymentResponse, RazorpayOrderResponse } from "@/types";

interface CheckoutClientProps {
  imageId: string;
  imageTitle: string;
  price: number;
}

export default function CheckoutClient({
  imageId,
  imageTitle,
  price,
}: CheckoutClientProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<RazorpayOrderResponse | null>(null);

  // 1. Triggered when client clicks "Pay Now" on the form
  const handleFormSubmit = async (formData: { email: string; name: string }) => {
    setLoading(true);
    setOrderData(null);

    try {
      const response = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageId,
          email: formData.email,
          name: formData.name,
        }),
      });

      const data: CreateOrderResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not initialize checkout order.");
      }

      // Store order details in state, triggering the RazorpayCheckout effect
      setOrderData(data);
      addToast("Connecting to secure payment gateway...", "info");
    } catch (err) {
      console.error(err);
      addToast(err instanceof Error ? err.message : "Failed to create order.", "error");
      setLoading(false);
    }
  };

  // 2. Triggered when Razorpay Checkout modal completes successfully
  const handlePaymentSuccess = async (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    if (!orderData) return;

    addToast("Verifying payment transaction...", "info");

    try {
      const res = await fetch("/api/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          orderId: orderData.orderId,
        }),
      });

      const data: VerifyPaymentResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Signature verification failed.");
      }

      addToast("Payment successful! License unlocked.", "success");
      
      // Redirect to success page
      router.push(`/payment/success?orderId=${data.orderId}`);
    } catch (err) {
      console.error(err);
      addToast(err instanceof Error ? err.message : "Failed to verify transaction.", "error");
      setLoading(false);
    }
  };

  // 3. Triggered if payment fails inside Razorpay modal
  const handlePaymentFailure = (errorMessage: string) => {
    addToast(`Payment failed: ${errorMessage}`, "error");
    setLoading(false);
  };

  // 4. Triggered if user manually closes the Razorpay modal
  const handlePaymentCancel = () => {
    addToast("Payment cancelled by user.", "info");
    setLoading(false);
  };

  return (
    <>
      <CheckoutForm
        imageTitle={imageTitle}
        price={price}
        loading={loading}
        onSubmit={handleFormSubmit}
      />

      {/* Conditionally loads script and triggers payment popup when orderData is present */}
      {orderData && (
        <RazorpayCheckout
          orderData={orderData}
          onSuccess={handlePaymentSuccess}
          onFailure={handlePaymentFailure}
          onCancel={handlePaymentCancel}
        />
      )}
    </>
  );
}
