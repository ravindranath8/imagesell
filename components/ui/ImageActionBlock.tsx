"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CUSTOMER_EMAIL_KEY } from "@/constants";
import type { PurchaseCheckResponse } from "@/types";

interface ImageActionBlockProps {
  imageId: string;
  price: number;
}

export default function ImageActionBlock({
  imageId,
  price,
}: ImageActionBlockProps) {
  const [email, setEmail] = useState<string | null>(null);
  const [purchased, setPurchased] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedEmail = localStorage.getItem(CUSTOMER_EMAIL_KEY);
      setEmail(savedEmail);
      
      if (savedEmail) {
        checkPurchase(savedEmail);
      } else {
        setLoading(false);
      }
    }
  }, [imageId]);

  const checkPurchase = async (customerEmail: string) => {
    try {
      const res = await fetch(
        `/api/orders/check?imageId=${imageId}&email=${encodeURIComponent(customerEmail)}`
      );
      const data: PurchaseCheckResponse = await res.json();
      if (data.success && data.purchased) {
        setPurchased(true);
      }
    } catch (err) {
      console.error("Error checking purchase status:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full mt-4 h-12 animate-pulse bg-slate-200 dark:bg-zinc-800 rounded-2xl" />
    );
  }

  if (purchased && email) {
    return (
      <div className="space-y-3 mt-4">
        <a
          href={`/api/download/${imageId}?email=${encodeURIComponent(email)}`}
          className="w-full inline-flex items-center justify-center rounded-2xl bg-emerald-600 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all duration-200 hover:shadow-emerald-500/30"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="mr-2 h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
            />
          </svg>
          Download Original Image
        </a>
        <p className="text-center text-[10px] text-slate-500 dark:text-zinc-500">
          Standard personal & commercial license activated.
        </p>
      </div>
    );
  }

  return (
    <Link
      href={`/checkout/${imageId}`}
      className="w-full mt-4 block text-center rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all duration-200 hover:shadow-blue-500/30 dark:bg-blue-500 dark:hover:bg-blue-600"
    >
      Buy Now
    </Link>
  );
}
