import Link from "next/link";
import { searchImages } from "@/lib/db-image-store";
import ImageCard from "@/components/ui/ImageCard";
import SearchBar from "@/components/ui/SearchBar";
import { IMAGE_CATEGORIES } from "@/constants";

export const dynamic = "force-dynamic";

type SearchParams = {
  search?: string;
  category?: string;
};

export default async function ImageGalleryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const activeSearch = params.search ?? "";
  const activeCategory = params.category ?? "All";

  // Fetch filtered images based on search params
  const images = await searchImages(activeSearch, activeCategory);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-zinc-950 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400">
              Browse images
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Marketplace Gallery
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
              Discover stunning photographs available in our marketplace.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Back to Home
          </Link>
        </div>

        {/* Filter Controls & Search */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Reusable Search Bar */}
          <div className="w-full lg:max-w-md">
            <SearchBar placeholder="Search titles, descriptions, tags..." defaultValue={activeSearch} />
          </div>

          {/* Category Quick Filters */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-semibold text-slate-500 dark:text-zinc-400 mr-2">
              Categories:
            </span>
            <Link
              href="/images"
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeCategory === "All"
                  ? "bg-blue-600 text-white shadow-md dark:bg-blue-500"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-850"
              }`}
            >
              All
            </Link>
            {IMAGE_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/images?category=${encodeURIComponent(cat)}${activeSearch ? `&search=${encodeURIComponent(activeSearch)}` : ""}`}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeCategory === cat
                    ? "bg-blue-600 text-white shadow-md dark:bg-blue-500"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-850"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Gallery Results */}
        {images.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-16 text-center dark:border-zinc-850 dark:bg-zinc-900">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="mx-auto h-12 w-12 text-slate-400 dark:text-zinc-600"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375 0 1 1-.75 0 .375 0 0 1 .75 0Z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              No matching assets
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
              We couldn't find any images matching your request. Try adjusting your search query.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <ImageCard key={image.id} image={image} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
