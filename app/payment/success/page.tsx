import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ orderId?: string }>;
}

export default async function PaymentSuccessPage({ searchParams }: Props) {
  const resolvedParams = await searchParams;
  const orderId = resolvedParams.orderId;

  if (!orderId) {
    notFound();
  }

  // Fetch the order with user and image details
  let order = null;
  try {
    order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        image: true,
      },
    });
  } catch (error) {
    console.error("Database connection failed on PaymentSuccessPage query:", error);
  }

  if (!order) {
    return (
      <main className="min-h-screen bg-transparent px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md text-center animate-scale-in">
          <div className="rounded-3xl border border-red-200/60 bg-red-50/80 backdrop-blur-sm p-8 text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            <h2 className="text-xl font-bold">Order not found</h2>
            <p className="mt-2 text-sm">We couldn't locate this transaction record.</p>
          </div>
          <Link href="/" className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all">
            Return to Home
          </Link>
        </div>
      </main>
    );
  }

  const isPaid = order.paymentStatus === "PAID";

  return (
    <main className="min-h-screen bg-transparent px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-2xl text-center">
        {/* Animated Checkmark Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 dark:from-emerald-950/30 dark:to-teal-950/30 dark:text-emerald-400 animate-confetti-pop shadow-lg shadow-emerald-500/20">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={3}
            stroke="currentColor"
            className="h-10 w-10"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl animate-fade-in-up stagger-1">
          {isPaid ? "Payment Successful!" : "Payment Status Pending"}
        </h1>
        <p className="mt-3 text-base text-slate-500 dark:text-zinc-400 animate-fade-in-up stagger-2">
          {isPaid
            ? `Thank you for your purchase, ${order.user.name}. Your standard license has been successfully unlocked.`
            : "Your transaction is processing. Please refresh in a moment to access your download."}
        </p>

        {/* Order Details Panel */}
        <div className="mt-10 overflow-hidden rounded-3xl glass-premium shadow-xl text-left animate-fade-in-up stagger-3">
          <div className="relative aspect-video w-full bg-slate-100/80 dark:bg-zinc-950/80 border-b border-slate-100/60 dark:border-zinc-800/60 overflow-hidden group">
            <img
              src={order.image.imageUrl}
              alt={order.image.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {order.image.title}
                </h3>
                <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
                  ID: {order.image.id}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-1 text-sm font-bold text-emerald-600 dark:from-emerald-900/30 dark:to-teal-900/30 dark:text-emerald-400">
                ₹{order.amount.toFixed(2)}
              </span>
            </div>

            <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60 grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <span className="text-slate-400 dark:text-zinc-500 block text-xs font-bold uppercase tracking-wider">Order ID</span>
                <span className="font-semibold text-slate-800 dark:text-zinc-200 block mt-1 line-clamp-1">{order.id}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-zinc-500 block text-xs font-bold uppercase tracking-wider">Razorpay Payment ID</span>
                <span className="font-semibold text-slate-800 dark:text-zinc-200 block mt-1 line-clamp-1">{order.razorpayPaymentId || "N/A"}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-zinc-500 block text-xs font-bold uppercase tracking-wider">Delivered to</span>
                <span className="font-semibold text-slate-800 dark:text-zinc-200 block mt-1 line-clamp-1">{order.user.email}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-zinc-500 block text-xs font-bold uppercase tracking-wider">Date &amp; Time</span>
                <span className="font-semibold text-slate-800 dark:text-zinc-200 block mt-1">
                  {new Date(order.createdAt).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            </div>

            {/* Secure Download Button */}
            {isPaid && (
              <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60">
                <a
                  href={`/api/download/${order.imageId}?email=${encodeURIComponent(order.user.email)}`}
                  className="w-full inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 py-4 text-center text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-500 hover:to-teal-500 hover:shadow-emerald-500/30 transition-all duration-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="mr-2 h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                    />
                  </svg>
                  Download Original Image
                </a>
                <p className="mt-3 text-center text-xs text-slate-400 dark:text-zinc-500">
                  This download token is securely bound to your email. You can download again anytime from your profile history.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Next Actions */}
        <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4 animate-fade-in-up stagger-4">
          <Link
            href="/images"
            className="w-full sm:w-auto rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 hover:shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Continue Shopping
          </Link>
          <Link
            href="/purchases"
            className="w-full sm:w-auto rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all duration-200"
          >
            View Purchase History
          </Link>
        </div>
      </div>
    </main>
  );
}
