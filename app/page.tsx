import Link from "next/link";
import { getAllImages } from "@/lib/db-image-store";
import ImageCard from "@/components/ui/ImageCard";
import SearchBar from "@/components/ui/SearchBar";
import { IMAGE_CATEGORIES } from "@/constants";

export const dynamic = "force-dynamic";

export default async function Home() {
  const images = await getAllImages();
  const latestImages = images.slice(0, 6);
  
  // Create a randomized order list for "Popular Images"
  const popularImages = [...images]
    .sort(() => 0.5 - Math.random())
    .slice(0, 6);

  // Category visual themes mapping (premium linear gradients)
  const categoryGradients: Record<string, string> = {
    Nature: "from-emerald-500 to-teal-600",
    Architecture: "from-blue-500 to-indigo-600",
    People: "from-orange-400 to-red-500",
    Technology: "from-purple-500 to-indigo-700",
    Abstract: "from-pink-500 to-rose-600",
    Food: "from-yellow-400 to-orange-500",
    Travel: "from-cyan-500 to-blue-600",
    Animals: "from-lime-500 to-green-600",
    Business: "from-slate-700 to-slate-900",
    Other: "from-gray-500 to-slate-600",
  };

  return (
    <main className="min-h-screen bg-transparent transition-colors">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-black py-24 md:py-36 text-white border-b border-slate-200/10 dark:border-zinc-800/30 animate-fade-in-up">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent)] pointer-events-none" />
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] pointer-events-none mix-blend-overlay"></div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.4em] text-blue-400 text-glow animate-float">
            Premium Stock Media Marketplace
          </p>
          <h1 className="mx-auto mt-6 max-w-5xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1] bg-gradient-to-b from-white via-blue-50 to-slate-400 bg-clip-text text-transparent text-glow">
            Discover and acquire the best visual narratives.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300 md:text-xl font-light">
            Browse high-resolution curated assets captured by creators worldwide. Securely list, manage, and download premium media.
          </p>

          {/* Search bar integration */}
          <div className="mx-auto mt-12 max-w-3xl glass-panel p-2 rounded-3xl shadow-2xl animate-scale-in">
            <SearchBar placeholder="Search across high-resolution photos..." />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Categories Section */}
        <section className="mb-20">
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Browse by Category
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                Explore curated assets sorted by theme.
              </p>
            </div>
            <Link
              href="/images"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition"
            >
              Browse all categories &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {IMAGE_CATEGORIES.map((cat) => {
              const gradient = categoryGradients[cat] || "from-gray-500 to-slate-600";
              return (
                <Link
                  key={cat}
                  href={`/images?category=${encodeURIComponent(cat)}`}
                  className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-6 shadow-md hover-glow`}
                >
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-black/0 transition duration-300" />
                  <span className="relative z-10 text-sm font-bold text-white tracking-widest drop-shadow-md">
                    {cat}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Latest Uploads Section */}
        <section className="mb-20">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Latest Additions
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                Freshly uploaded visual masterworks.
              </p>
            </div>
            <Link
              href="/images"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition"
            >
              View Gallery &rarr;
            </Link>
          </div>

          {latestImages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-zinc-850 dark:bg-zinc-900">
              No images uploaded yet. Access the admin dashboard to populate the marketplace.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestImages.map((image) => (
                <ImageCard key={image.id} image={image} />
              ))}
            </div>
          )}
        </section>

        {/* Popular Images Section */}
        <section>
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Popular Selections
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
              Highly demanded photographs and graphics.
            </p>
          </div>

          {popularImages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-zinc-850 dark:bg-zinc-900">
              No popular selections found.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {popularImages.map((image) => (
                <ImageCard key={image.id} image={image} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
