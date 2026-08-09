import Link from "next/link";
import { notFound } from "next/navigation";
import { getImageById } from "@/lib/db-image-store";
import CheckoutClient from "./CheckoutClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ imageId: string }>;
}

export default async function CheckoutPage({ params }: Props) {
  const resolvedParams = await params;
  const { imageId } = resolvedParams;

  // Fetch the image from the database wrapper
  let image = null;
  try {
    image = await getImageById(imageId);
  } catch (error) {
    console.error("Exception loading image for checkout page:", error);
  }

  if (!image) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-transparent px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-4xl">
        {/* Navigation */}
        <div className="mb-8 flex items-center justify-between animate-fade-in-up">
          <Link
            href={`/images/${image.id}`}
            className="inline-flex items-center text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
          >
            &larr; Back to details
          </Link>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400">
            Secure Checkout
          </span>
        </div>

        {/* Checkout Header */}
        <div className="mb-10 text-center md:text-left animate-fade-in-up stagger-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Complete your order
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            Secure your high-resolution licensing agreement in a few simple steps.
          </p>
        </div>

        {/* Checkout Grid */}
        <div className="grid gap-10 md:grid-cols-[1fr_0.9fr]">
          {/* Left panel: Info and Form */}
          <div className="rounded-3xl glass-premium p-8 shadow-lg animate-fade-in-up stagger-2">
            <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-6">
              Billing Information
            </h2>
            <CheckoutClient
              imageId={image.id}
              imageTitle={image.title}
              price={image.price}
            />
          </div>

          {/* Right panel: Summary Card */}
          <div className="space-y-6 animate-fade-in-up stagger-3">
            {/* Image Preview & Details Card */}
            <div className="overflow-hidden rounded-3xl glass-premium shadow-lg">
              <div className="relative aspect-video w-full bg-slate-100/80 dark:bg-zinc-950/80 overflow-hidden group">
                <img
                  src={image.imageUrl}
                  alt={image.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <span className="rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-1 text-xs font-semibold text-blue-600 dark:from-blue-900/30 dark:to-indigo-900/30 dark:text-blue-400">
                  {image.category}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
                  {image.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400 dark:text-zinc-500">
                  Standard Royalty-Free Digital License
                </p>

                <div className="mt-6 border-t border-slate-100/60 pt-4 dark:border-zinc-800/60 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 dark:text-zinc-400">Image License</span>
                    <span className="font-semibold text-slate-800 dark:text-zinc-200">₹{image.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 dark:text-zinc-400">Gateway Fees</span>
                    <span className="text-emerald-600 font-semibold dark:text-emerald-400">FREE</span>
                  </div>
                  <div className="border-t border-slate-100/60 pt-3 dark:border-zinc-800/60 flex justify-between text-base font-bold">
                    <span className="text-slate-900 dark:text-white">Total Amount</span>
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">₹{image.price.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Badges */}
            <div className="rounded-2xl glass-premium p-6 space-y-4 animate-fade-in-up stagger-4">
              <div className="flex items-start gap-3">
                <span className="text-lg mt-0.5">🔒</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wide">Secure Transaction</h4>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Your details are protected using 256-bit SSL encryption. We never store card details.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-slate-200/40 pt-4 dark:border-zinc-800/40">
                <span className="text-lg mt-0.5">💳</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wide">Razorpay Secured Gateway</h4>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Support for UPI, Net Banking, Credit/Debit cards, Google Pay, and other standard options.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
