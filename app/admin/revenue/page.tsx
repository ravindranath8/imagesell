"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearAdminLoggedIn } from "../auth";
import { useToast } from "@/components/ui/Toast";
import type { Order } from "@/types";

export default function AdminRevenuePage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load revenue data.");
      }

      setOrders(data.orders ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load revenue data.");
      addToast("Failed to fetch orders for revenue analysis", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Compute metrics
  const paidOrders = orders.filter((o) => o.paymentStatus === "PAID");
  const totalRevenue = paidOrders.reduce((acc, o) => acc + o.amount, 0);
  const salesCount = paidOrders.length;
  const averageOrderValue = salesCount > 0 ? totalRevenue / salesCount : 0;
  
  // Calculate unique paying customers
  const uniquePayingUsers = new Set(paidOrders.map((o) => o.userId)).size;

  // Calculate top-selling images
  const imageSalesMap = new Map<string, { title: string; imageUrl: string; price: number; sales: number; revenue: number }>();
  
  paidOrders.forEach((order) => {
    if (order.image) {
      const current = imageSalesMap.get(order.imageId) || {
        title: order.image.title,
        imageUrl: order.image.imageUrl,
        price: order.amount,
        sales: 0,
        revenue: 0,
      };
      
      imageSalesMap.set(order.imageId, {
        ...current,
        sales: current.sales + 1,
        revenue: current.revenue + order.amount,
      });
    }
  });

  const topSellingImages = Array.from(imageSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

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
              Financial health & sales analytics.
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
            className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
          >
            Payments
          </Link>
          <Link
            href="/admin/revenue"
            className="border-b-2 border-blue-600 px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400"
          >
            Revenue Dashboard
          </Link>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-6">
            <div className="grid gap-5 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 bg-white dark:bg-zinc-900 rounded-3xl" />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <div className="h-96 bg-white dark:bg-zinc-900 rounded-3xl" />
              <div className="h-96 bg-white dark:bg-zinc-900 rounded-3xl" />
            </div>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            {error}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Financial Overview Cards */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-slate-200/60 bg-emerald-500/10 border-emerald-500/20 p-6 shadow-sm dark:border-emerald-500/10 dark:bg-emerald-950/10">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Gross Sales Revenue</p>
                <h3 className="mt-2 text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">₹{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Licenses Granted</p>
                <h3 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{salesCount}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Average Order Value</p>
                <h3 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">₹{averageOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Paying Customers</p>
                <h3 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{uniquePayingUsers}</h3>
              </div>
            </div>

            {/* Split Analytics Section */}
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              {/* Top Selling Assets */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-6">Top Performing Assets</h2>
                {topSellingImages.length === 0 ? (
                  <p className="text-slate-400 text-sm py-8 text-center">No images have been purchased yet.</p>
                ) : (
                  <div className="space-y-4">
                    {topSellingImages.map((img, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950/50">
                        <div className="flex items-center gap-3">
                          <img
                            src={img.imageUrl}
                            alt={img.title}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div>
                            <h4 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-1">{img.title}</h4>
                            <p className="text-xs text-slate-400 dark:text-zinc-500">{img.sales} sales • ₹{img.price} each</p>
                          </div>
                        </div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                          ₹{img.revenue.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Successful Purchases */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-6">Recent Transactions</h2>
                {paidOrders.length === 0 ? (
                  <p className="text-slate-400 text-sm py-8 text-center">No transactions completed yet.</p>
                ) : (
                  <div className="space-y-4">
                    {paidOrders.slice(0, 5).map((order, i) => {
                      const email = order.user?.email || "Unknown User";
                      const title = order.image?.title || "Unknown Asset";
                      return (
                        <div key={i} className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-zinc-850 text-xs">
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">{title}</div>
                            <div className="text-slate-400 dark:text-zinc-500 mt-0.5">{email}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-slate-900 dark:text-white">₹{order.amount.toFixed(2)}</div>
                            <div className="text-slate-400 dark:text-zinc-500 mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
