"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

interface RazorpayCheckoutProps {
  orderData: {
    orderId: string;
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId: string;
    customerName: string;
    customerEmail: string;
    imageTitle: string;
  } | null;
  onSuccess: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  onFailure: (error: string) => void;
  onCancel: () => void;
}

export default function RazorpayCheckout({
  orderData,
  onSuccess,
  onFailure,
  onCancel,
}: RazorpayCheckoutProps) {
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    // If the window already has Razorpay, set loaded to true
    if ((window as any).Razorpay) {
      setScriptLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!scriptLoaded || !orderData) return;

    try {
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "PixelVault",
        description: `License for ${orderData.imageTitle}`,
        image: "/favicon.ico", // Logo
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: orderData.customerName,
          email: orderData.customerEmail,
        },
        theme: {
          color: "#3b82f6", // Indigo/Blue matching PixelVault UI
        },
        handler: function (response: any) {
          onSuccess({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: function () {
            onCancel();
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      
      rzp.on("payment.failed", function (response: any) {
        onFailure(response.error.description || "Payment failed.");
      });

      rzp.open();
    } catch (err) {
      console.error("Razorpay instance error:", err);
      onFailure("Failed to open payment gateway modal.");
    }
  }, [scriptLoaded, orderData]);

  return (
    <>
      <Script
        id="razorpay-checkout-script"
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setScriptLoaded(true)}
        onError={() => onFailure("Failed to load Razorpay payment script.")}
        strategy="lazyOnload"
      />
    </>
  );
}
