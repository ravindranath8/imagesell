"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearAdminLoggedIn } from "../auth";
import { useToast } from "@/components/ui/Toast";
import type { OrdersResponse, Order } from "@/types";

export default function AdminOrdersPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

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

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders");
      const data: OrdersResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load orders.");
      }

      setOrders(data.orders ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load orders.");
      addToast("Failed to fetch orders", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filtered orders
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === "All" || order.paymentStatus === statusFilter;
    
    const email = order.user?.email || "";
    const name = order.user?.name || "";
    const imageTitle = order.image?.title || "";
    const matchesSearch =
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      imageTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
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
              Customer orders tracking log.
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
            className="border-b-2 border-blue-600 px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400"
          >
            Orders
          </Link>
          <Link
            href="/admin/payments"
            className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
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

        {/* Search & Filter Bar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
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
              placeholder="Search email, name, image title, or order ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-xl" />
            <div className="h-16 bg-white dark:bg-zinc-900 rounded-2xl" />
            <div className="h-16 bg-white dark:bg-zinc-900 rounded-2xl" />
            <div className="h-16 bg-white dark:bg-zinc-900 rounded-2xl" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            {error}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-16 text-center dark:border-zinc-850 dark:bg-zinc-900">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No orders found</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Adjust your search parameters or wait for client transactions.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:border-zinc-850 dark:bg-zinc-900/50 dark:text-zinc-500">
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-850 text-sm text-slate-700 dark:text-zinc-300">
                {filteredOrders.map((order) => {
                  const customerEmail = order.user?.email || order.userId;
                  const customerName = order.user?.name || "Customer";
                  const imageTitle = order.image?.title || "Unknown Asset";
                  
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/50 transition">
                      <td className="px-6 py-4 font-mono text-xs select-all text-slate-500 dark:text-zinc-400" title={order.id}>
                        {order.id.slice(0, 8)}...
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">{customerName}</div>
                          <div className="text-xs text-slate-400 dark:text-zinc-500">{customerEmail}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate" title={imageTitle}>
                        {imageTitle}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                        ₹{order.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
                            order.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                              : order.paymentStatus === "PENDING"
                                ? "bg-amber-100 text-amber-850 dark:bg-amber-950/30 dark:text-amber-400"
                                : order.paymentStatus === "FAILED"
                                  ? "bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400"
                                  : "bg-slate-100 text-slate-800 dark:bg-zinc-800 dark:text-zinc-400"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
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
