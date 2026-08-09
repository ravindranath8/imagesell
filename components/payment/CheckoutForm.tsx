"use client";

import React, { useState, useEffect } from "react";
import { CUSTOMER_EMAIL_KEY, CUSTOMER_NAME_KEY } from "@/constants";

interface CheckoutFormProps {
  imageTitle: string;
  price: number;
  loading: boolean;
  onSubmit: (data: { email: string; name: string }) => void;
}

export default function CheckoutForm({
  imageTitle,
  price,
  loading,
  onSubmit,
}: CheckoutFormProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  // Load saved name and email from localStorage if available
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedEmail = localStorage.getItem(CUSTOMER_EMAIL_KEY) || "";
      const savedName = localStorage.getItem(CUSTOMER_NAME_KEY) || "";
      setEmail(savedEmail);
      setName(savedName);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !name.trim()) {
      setError("Please fill in both name and email fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Save to localStorage
    localStorage.setItem(CUSTOMER_EMAIL_KEY, email.trim().toLowerCase());
    localStorage.setItem(CUSTOMER_NAME_KEY, name.trim());

    onSubmit({
      email: email.trim().toLowerCase(),
      name: name.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-red-200/60 bg-red-50/80 backdrop-blur-sm p-4 text-sm text-red-700 dark:border-red-950/30 dark:bg-red-950/20 dark:text-red-400 animate-scale-in">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="name"
          className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500"
        >
          Full Name
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Jane Doe"
          disabled={loading}
          required
          className="mt-2 w-full rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:shadow-lg focus:shadow-blue-500/5 dark:border-zinc-700/60 dark:bg-zinc-800/80 dark:text-white dark:focus:border-blue-500"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500"
        >
          Email Address
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. jane@example.com"
          disabled={loading}
          required
          className="mt-2 w-full rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:shadow-lg focus:shadow-blue-500/5 dark:border-zinc-700/60 dark:bg-zinc-800/80 dark:text-white dark:focus:border-blue-500"
        />
        <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
          The download link and purchase history will be linked to this email.
        </p>
      </div>

      <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60">
        <button
          type="submit"
          disabled={loading}
          className="relative w-full flex items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-4 text-center text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-500/30 hover:scale-[1.01] transition-all duration-200 disabled:from-blue-400 disabled:to-indigo-400 disabled:scale-100"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Initiating Payment...
            </span>
          ) : (
            `Proceed to Pay ₹${price}`
          )}
        </button>
      </div>
    </form>
  );
}
