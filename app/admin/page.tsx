"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { clearAdminLoggedIn } from "./auth";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { IMAGE_CATEGORIES } from "@/constants";
import type { Order } from "@/types";

type StoredImage = {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  tags: string[];
  uploadDate: string;
};

export default function AdminPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [images, setImages] = useState<StoredImage[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Deletion Dialog State
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteInProgressId, setDeleteInProgressId] = useState<string | null>(null);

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

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const [imagesRes, ordersRes] = await Promise.all([
        fetch("/api/images"),
        fetch("/api/orders"),
      ]);

      const imagesData = await imagesRes.json();
      const ordersData = await ordersRes.json();

      if (!imagesRes.ok || !imagesData.success) {
        throw new Error(imagesData.error || "Unable to load images.");
      }

      setImages(imagesData.images ?? []);

      if (ordersRes.ok && ordersData.success) {
        setOrders(ordersData.orders ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
      addToast("Failed to fetch dashboard data", "error");
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    const id = deleteId;
    setDeleteId(null);
    setDeleteInProgressId(id);

    try {
      const response = await fetch(`/api/images/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to delete the image.");
      }

      addToast("Image deleted successfully.", "success");
      // Instantly update state without page reload
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to delete the image.";
      addToast(msg, "error");
    } finally {
      setDeleteInProgressId(null);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Filtered Images
  const filteredImages = images.filter((image) => {
    const matchesSearch =
      image.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (image.description && image.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (image.tags && image.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory =
      selectedCategory === "All" || image.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Calculate statistics
  const totalImages = images.length;
  const totalValue = images.reduce((acc, img) => acc + (img.price || 0), 0);
  const categoriesCount = new Set(images.map((img) => img.category || "Other")).size;

  const totalOrders = orders.length;
  const paidOrders = orders.filter((o) => o.paymentStatus === "PAID");
  const totalPaidCount = paidOrders.length;
  const totalRevenue = paidOrders.reduce((acc, o) => acc + o.amount, 0);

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
              Complete catalog management dashboard.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/admin/new"
              className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 hover:shadow-blue-500/30 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="mr-2 h-4 w-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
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
            className="border-b-2 border-blue-600 px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400"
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
            className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
          >
            Revenue Dashboard
          </Link>
        </div>

        {/* Stats Cards Section */}
        <div className="mb-10 space-y-6">
          {/* Catalog Stats */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3">Catalog Statistics</h4>
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Total Images</p>
                <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{totalImages}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Catalog Value</p>
                <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">₹{totalValue.toLocaleString()}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Active Categories</p>
                <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{categoriesCount}</h3>
              </div>
            </div>
          </div>

          {/* Sales & Revenue Stats */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3">Sales & Revenue Statistics</h4>
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="rounded-3xl border border-slate-200/60 bg-emerald-500/10 border-emerald-500/20 p-6 shadow-sm dark:border-emerald-500/10 dark:bg-emerald-950/10">
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Total Revenue</p>
                <h3 className="mt-2 text-3xl font-bold text-emerald-700 dark:text-emerald-300">₹{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Total Orders</p>
                <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{totalOrders}</h3>
              </div>
              <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Paid Licences</p>
                <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{totalPaidCount}</h3>
              </div>
            </div>
          </div>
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
              placeholder="Search title, description, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <option value="All">All Categories</option>
              {IMAGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dashboard Catalog Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-3xl bg-white p-4 shadow dark:bg-zinc-900">
                <div className="h-48 w-full rounded-2xl bg-slate-200 dark:bg-zinc-800" />
                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200 dark:bg-zinc-800" />
                <div className="mt-2 h-4 w-1/4 rounded bg-slate-200 dark:bg-zinc-800" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            {error}
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-16 text-center dark:border-zinc-850 dark:bg-zinc-900">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No images match your query</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Try adjusting your filters or upload a new visual.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredImages.map((image) => (
              <div
                key={image.id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg dark:border-zinc-850 dark:bg-zinc-900"
              >
                <div className="relative h-56 w-full bg-slate-100 dark:bg-zinc-950">
                  <img
                    src={image.imageUrl}
                    alt={image.title}
                    className="h-full w-full object-cover"
                  />
                  {image.category && (
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur-sm dark:bg-zinc-900/90 dark:text-zinc-200">
                      {image.category}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-bold text-slate-950 dark:text-white line-clamp-1">{image.title}</h2>
                  <p className="mt-2 text-lg font-semibold text-emerald-600 dark:text-emerald-400">₹{image.price}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Uploaded on {new Date(image.uploadDate).toLocaleDateString()}
                  </p>

                  {/* Actions */}
                  <div className="mt-5 flex gap-2">
                    <Link
                      href={`/admin/${image.id}/edit`}
                      className="flex-1 rounded-2xl bg-amber-500 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/images/${image.id}`}
                      target="_blank"
                      className="flex-1 rounded-2xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-850"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteId(image.id)}
                      disabled={deleteInProgressId === image.id}
                      className="flex-1 rounded-2xl bg-red-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:bg-red-400"
                    >
                      {deleteInProgressId === image.id ? "..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Image"
        message="Are you sure you want to delete this image? This action will remove the record and delete the media file permanently."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </main>
  );
}
