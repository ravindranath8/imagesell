"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearAdminLoggedIn } from "../auth";
import { useToast } from "@/components/ui/Toast";
import type { Payment } from "@/types";

export default function AdminPaymentsPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      clearAdminLoggedIn();
      addToast("Successfully logged out", "info");
      startTransition(() => {
        router.replace("/admin/login");
        router.refresh();
      });
    } catch {
      addToast("Error during logout", "error");
    }
  };

  const fetchPayments = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/payments");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load payments.");
      }

      setPayments(data.payments ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load payments.");
      addToast("Failed to fetch payments", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // Filtered payments
  const filteredPayments = payments.filter((payment) => {
    const email = payment.order?.user?.email || "";
    const pId = payment.razorpayPaymentId || "";
    const oId = payment.razorpayOrderId || "";
    const method = payment.method || "";

    const query = searchQuery.toLowerCase();
    return (
      email.toLowerCase().includes(query) ||
      pId.toLowerCase().includes(query) ||
      oId.toLowerCase().includes(query) ||
      method.toLowerCase().includes(query)
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8 dark:bg-zinc-950 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Admin Portal
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
              Gateway transaction ledger.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/admin/new"
              className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 hover:shadow-blue-500/30 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Upload New Image
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-850"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="mb-8 border-b border-slate-200 dark:border-zinc-800/80 flex flex-wrap gap-2">
          <Link
            href="/admin"
            className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
          >
            Catalog Images
          </Link>
          <Link
            href="/admin/orders"
            className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
          >
            Orders
          </Link>
          <Link
            href="/admin/payments"
            className="border-b-2 border-blue-600 px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400"
          >
            Payments
          </Link>
          <Link
            href="/admin/revenue"
            className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
          >
            Revenue Dashboard
          </Link>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637Z"
                />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search Razorpay payment/order ID, method, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-500"
            />
          </div>
        </div>

        {/* Payments Table */}
        {loading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-xl" />
            <div className="h-16 bg-white dark:bg-zinc-900 rounded-2xl" />
            <div className="h-16 bg-white dark:bg-zinc-900 rounded-2xl" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            {error}
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-16 text-center dark:border-zinc-850 dark:bg-zinc-900">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No transactions found</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Verified transaction receipts appear here once sales complete.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:border-zinc-850 dark:bg-zinc-900/50 dark:text-zinc-500">
                  <th className="px-6 py-4">Razorpay Payment ID</th>
                  <th className="px-6 py-4">Razorpay Order ID</th>
                  <th className="px-6 py-4">Customer Email</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-850 text-sm text-slate-700 dark:text-zinc-300">
                {filteredPayments.map((payment) => {
                  const customerEmail = payment.order?.user?.email || "Unknown User";
                  return (
                    <tr key={payment.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/50 transition">
                      <td className="px-6 py-4 font-mono text-xs select-all text-blue-600 dark:text-blue-400 font-semibold">
                        {payment.razorpayPaymentId}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs select-all text-slate-500 dark:text-zinc-500">
                        {payment.razorpayOrderId}
                      </td>
                      <td className="px-6 py-4">
                        {customerEmail}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                        ₹{payment.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap capitalize">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-zinc-800 dark:text-zinc-400">
                          {payment.method || "online"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {new Date(payment.createdAt).toLocaleString(undefined, {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
