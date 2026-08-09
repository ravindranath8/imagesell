"use client";

import Link from "next/link";
import type { StoredImage } from "@/types";

type ImageCardProps = {
  image: StoredImage;
  showCategory?: boolean;
};

export default function ImageCard({
  image,
  showCategory = true,
}: ImageCardProps) {
  return (
    <div className="group relative h-96 overflow-hidden rounded-3xl bg-slate-900 shadow-lg card-3d-hover transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/15 dark:hover:shadow-indigo-500/10">
      {/* Animated border glow on hover */}
      <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-20"
        style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2), rgba(6,182,212,0.3))",
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          padding: "1.5px",
          borderRadius: "1.5rem",
        }}
      />

      {/* Background Image */}
      <img
        src={image.imageUrl}
        alt={image.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        loading="lazy"
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-90" />

      {/* Subtle light sweep on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Content Container */}
      <div className="absolute inset-0 flex flex-col justify-end p-5">
        <div className="translate-y-4 transform transition-all duration-300 group-hover:translate-y-0">
          
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-xl font-bold text-white line-clamp-1 drop-shadow-md">
                {image.title}
              </h3>
              {showCategory && image.category && (
                <span className="mt-1 inline-block text-xs font-semibold uppercase tracking-wider text-blue-300 drop-shadow-sm">
                  {image.category}
                </span>
              )}
            </div>
            <span className="shrink-0 rounded-full glass-panel px-3 py-1 text-sm font-bold text-emerald-400 border-none bg-black/40 shadow-sm backdrop-blur-md">
              ₹{image.price}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 opacity-0 transition-all duration-300 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0">
            <Link
              href={`/images/${image.id}`}
              className="flex-1 rounded-xl glass-premium border border-white/20 bg-white/10 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-white/20 transition-all duration-200"
            >
              Details
            </Link>
            <Link
              href={`/checkout/${image.id}`}
              className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-500/40 transition-all duration-200"
            >
              Buy Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
