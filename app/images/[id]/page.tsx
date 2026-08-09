import Link from "next/link";
import { getImageById, getRelatedImages } from "@/lib/db-image-store";
import ImageCard from "@/components/ui/ImageCard";
import ImageActionBlock from "@/components/ui/ImageActionBlock";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ImageDetailPage({ params }: Props) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const image = await getImageById(id);

  if (!image) {
    return (
      <main className="min-h-screen bg-transparent px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center animate-scale-in">
          <div className="rounded-3xl border border-red-200/60 bg-red-50/80 backdrop-blur-sm p-12 text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            Image not found. It may have been removed from the gallery.
          </div>
          <div className="mt-8">
            <Link
              href="/images"
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-200 hover:from-blue-500 hover:to-indigo-500"
            >
              Back to Gallery
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Fetch related images in the same category
  const relatedImages = await getRelatedImages(image.id, image.category, 4);

  return (
    <main className="min-h-screen bg-transparent px-4 py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Navigation / Header */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between animate-fade-in-up">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400">
              Image detail
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              {image.title}
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/images"
              className="rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 hover:shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Back to Gallery
            </Link>
            <Link
              href="/"
              className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all duration-200"
            >
              Home
            </Link>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr] mb-20">
          {/* Left panel: Large Image */}
          <div className="overflow-hidden rounded-3xl glass-premium p-4 shadow-lg animate-fade-in-up stagger-2">
            <div className="overflow-hidden rounded-2xl bg-slate-100/80 dark:bg-zinc-950/80 group">
              <img
                src={image.imageUrl}
                alt={image.title}
                className="w-full object-contain max-h-[600px] mx-auto transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
          </div>

          {/* Right panel: Meta Info */}
          <div className="rounded-3xl glass-premium p-8 shadow-lg flex flex-col justify-between animate-fade-in-up stagger-3">
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Price
                </h3>
                <p className="mt-2 text-4xl font-extrabold text-slate-900 dark:text-white">
                  ₹{image.price}
                </p>
                <ImageActionBlock imageId={image.id} price={image.price} />
              </div>

              <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Uploaded
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-zinc-300">
                  {new Date(image.uploadDate).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>

              {image.category && (
                <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    Category
                  </h3>
                  <span className="mt-2 inline-block rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-1 text-sm font-semibold text-blue-700 dark:from-zinc-800 dark:to-zinc-800 dark:text-zinc-300">
                    {image.category}
                  </span>
                </div>
              )}

              {image.tags && image.tags.length > 0 && (
                <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    Keywords / Tags
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {image.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/images?search=${encodeURIComponent(tag)}`}
                        className="rounded-full bg-slate-100/80 hover:bg-slate-200/80 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:bg-zinc-700/80 transition-all duration-200 hover:scale-105"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {image.description && (
                <div className="border-t border-slate-100/60 pt-6 dark:border-zinc-800/60">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    Description
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                    {image.description}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 rounded-2xl bg-slate-50/80 backdrop-blur-sm p-4 dark:bg-zinc-950/50 text-xs text-slate-500">
              <span className="font-semibold block mb-1">Standard License Agreement</span>
              <span>All purchases include unlimited digital royalty-free personal and commercial usage licenses.</span>
            </div>
          </div>
        </div>

        {/* Related Images Section */}
        {relatedImages.length > 0 && (
          <section className="pt-16">
            <div className="gradient-divider mb-12" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-8">
              Related Visuals
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedImages.map((img, index) => (
                <div key={img.id} className={`animate-fade-in-up stagger-${Math.min(index + 1, 4)}`}>
                  <ImageCard image={img} showCategory={false} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
