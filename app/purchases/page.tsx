"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CUSTOMER_EMAIL_KEY } from "@/constants";
import { useToast } from "@/components/ui/Toast";
import type { OrdersResponse, Order } from "@/types";

export default function PurchasesPage() {
  const { addToast } = useToast();
  const [email, setEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Check if customer email is already saved in localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedEmail = localStorage.getItem(CUSTOMER_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setEmailInput(savedEmail);
        fetchPurchases(savedEmail);
      }
    }
  }, []);

  const fetchPurchases = async (targetEmail: string) => {
    setLoading(true);
    setSearched(true);
    try {
      const response = await fetch(`/api/orders?email=${encodeURIComponent(targetEmail)}`);
      const data: OrdersResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to fetch purchases.");
      }

      setOrders(data.orders || []);
      // Save valid search to state and localStorage
      setEmail(targetEmail);
      localStorage.setItem(CUSTOMER_EMAIL_KEY, targetEmail);
    } catch (err) {
      console.error(err);
      addToast(err instanceof Error ? err.message : "Failed to load purchases.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      addToast("Please enter an email address.", "info");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.trim())) {
      addToast("Please enter a valid email address.", "error");
      return;
    }
    fetchPurchases(emailInput.trim().toLowerCase());
  };

  const handleLogout = () => {
    localStorage.removeItem(CUSTOMER_EMAIL_KEY);
    setEmail("");
    setEmailInput("");
    setOrders([]);
    setSearched(false);
  };

  return (
    <main className="min-h-screen bg-transparent px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400">
              Customer Portal
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              My Library
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
              Access your standard licenses and download your purchased images.
            </p>
          </div>
          {email && (
            <button
              onClick={handleLogout}
              className="self-start sm:self-center rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 hover:shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Sign Out Library
            </button>
          )}
        </div>

        {/* Not Signed In State */}
        {!email && !searched ? (
          <div className="mx-auto max-w-md mt-12 animate-scale-in">
            {/* Ambient glow */}
            <div className="absolute left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-500/8 rounded-full blur-3xl animate-breathe pointer-events-none" />
            <div className="relative rounded-3xl glass-premium p-8 shadow-xl animate-pulse-glow">
              <div className="text-center mb-6">
                <span className="text-3xl">🔑</span>
                <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  Enter your email address
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                  Type the email used during checkout to view and download your licensed visual assets.
                </p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="jane@example.com"
                  required
                  className="w-full rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:shadow-lg focus:shadow-blue-500/5 dark:border-zinc-700/60 dark:bg-zinc-800/80 dark:text-white dark:focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-500/30 transition-all duration-200"
                >
                  Access My Library
                </button>
              </form>
            </div>
          </div>
        ) : loading ? (
          /* Loading Skeleton State */
          <div className="space-y-4 mt-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center justify-between rounded-3xl bg-white/60 backdrop-blur-sm p-6 shadow-sm dark:bg-zinc-900/60">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-slate-200 dark:bg-zinc-800" />
                  <div className="space-y-2">
                    <div className="h-4 w-40 rounded bg-slate-200 dark:bg-zinc-800" />
                    <div className="h-3 w-24 rounded bg-slate-200 dark:bg-zinc-800" />
                  </div>
                </div>
                <div className="h-10 w-24 rounded-2xl bg-slate-200 dark:bg-zinc-800" />
              </div>
            ))}
          </div>
        ) : searched && orders.length === 0 ? (
          /* Empty Purchases State */
          <div className="mt-8 rounded-3xl border border-dashed border-slate-200/60 bg-white/60 backdrop-blur-sm p-16 text-center dark:border-zinc-800/60 dark:bg-zinc-900/60 animate-scale-in">
            <span className="text-4xl">📂</span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              No purchases found
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
              We couldn't find any licensed assets for <strong className="text-slate-800 dark:text-zinc-200">{email}</strong>.
            </p>
            <button
              onClick={() => setSearched(false)}
              className="mt-6 inline-flex items-center justify-center rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-800/60 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all duration-200"
            >
              Try another email
            </button>
          </div>
        ) : (
          /* List of Purchases */
          <div className="space-y-4 mt-8">
            <p className="text-xs text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider mb-2 animate-fade-in-up">
              Viewing licenses linked to: {email}
            </p>
            {orders.map((order, index) => {
              const isPaid = order.paymentStatus === "PAID";
              return (
                <div
                  key={order.id}
                  className={`overflow-hidden rounded-3xl glass-premium p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 hover:shadow-lg transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 10)}`}
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    {order.image && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-zinc-950">
                        <img
                          src={order.image.imageUrl}
                          alt={order.image.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base">
                        {order.image?.title || "Unknown Image"}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-400 dark:text-zinc-500">
                        <span>Price: ₹{order.amount.toFixed(2)}</span>
                        <span>•</span>
                        <span>Purchased: {new Date(order.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span
                          className={`font-semibold ${
                            isPaid
                              ? "text-emerald-600 dark:text-emerald-400"
                              : order.paymentStatus === "PENDING"
                                ? "text-amber-500"
                                : "text-red-500"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isPaid ? (
                    <a
                      href={`/api/download/${order.imageId}?email=${encodeURIComponent(email)}`}
                      className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-3 text-sm font-semibold shadow-lg shadow-emerald-500/15 hover:shadow-emerald-500/25 transition-all duration-200"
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
                      Download Original
                    </a>
                  ) : (
                    <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500">
                      Unavailable
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
