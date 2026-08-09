import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative w-full border-t border-slate-100/60 bg-white/80 backdrop-blur-sm py-12 dark:border-zinc-800/60 dark:bg-zinc-950/80">
      {/* Animated gradient top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent animate-gradient-x" style={{ backgroundSize: "200% 100%" }} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* About Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-shimmer bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400">
              PixelVault
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed dark:text-zinc-400">
              High-quality curated stock visuals for digital creators, designers, and marketers. Discover stunning photography to fuel your projects.
            </p>
          </div>

          {/* Links Section 1 */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-zinc-400">
              <li>
                <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/images" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/images?showCategories=true" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                  Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Section 2 */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Legal
            </h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-zinc-400">
              <li>
                <Link href="/privacy" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Icons Section */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Follow Us
            </h4>
            <div className="flex gap-4">
              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-slate-100/80 p-2.5 text-slate-500 hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 hover:text-white hover:shadow-lg hover:shadow-purple-500/20 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-white transition-all duration-300 hover:scale-110"
                aria-label="Follow us on Instagram"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>

              {/* Twitter/X */}
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-slate-100/80 p-2.5 text-slate-500 hover:bg-gradient-to-br hover:from-blue-400 hover:to-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-500/20 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-white transition-all duration-300 hover:scale-110"
                aria-label="Follow us on Twitter"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                </svg>
              </a>

              {/* GitHub */}
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-slate-100/80 p-2.5 text-slate-500 hover:bg-gradient-to-br hover:from-gray-700 hover:to-gray-900 hover:text-white hover:shadow-lg hover:shadow-gray-500/20 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-white transition-all duration-300 hover:scale-110"
                aria-label="View Github Repository"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-slate-100/60 pt-8 text-center md:flex md:justify-between md:items-center dark:border-zinc-800/60">
          <p className="text-sm text-slate-400 dark:text-zinc-500">
            &copy; {currentYear} PixelVault. All rights reserved. Made for visual excellence.
          </p>
          <div className="mt-4 md:mt-0 flex justify-center gap-4 text-xs text-slate-400 dark:text-zinc-500">
            <span>Development Mode (Local Storage &amp; Local Media Assets)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
