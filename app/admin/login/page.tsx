"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setAdminLoggedIn } from "../auth";
import { useToast } from "@/components/ui/Toast";

export default function LoginPage() {
  const router = useRouter();
  const { addToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Invalid Email or Password");
      }

      setAdminLoggedIn();
      addToast("Login Successful! Welcome to the admin portal.", "success");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Authentication failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent px-4">
      {/* Ambient glow behind card */}
      <div className="absolute w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl animate-breathe pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-3xl animate-breathe pointer-events-none" style={{ animationDelay: "2s" }} />

      <div className="relative w-full max-w-md rounded-3xl glass-premium p-8 shadow-2xl animate-scale-in animate-pulse-glow">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Admin Login
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            Sign in to manage your image marketplace.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter Email"
                className="mt-2 block w-full rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-4 py-3.5 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:shadow-lg focus:shadow-blue-500/5 dark:border-zinc-700/60 dark:bg-zinc-800/80 dark:text-white dark:focus:border-blue-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter Password"
                className="mt-2 block w-full rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm px-4 py-3.5 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:shadow-lg focus:shadow-blue-500/5 dark:border-zinc-700/60 dark:bg-zinc-800/80 dark:text-white dark:focus:border-blue-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-200 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-500/30 hover:scale-[1.01] disabled:from-blue-400 disabled:to-indigo-400 disabled:scale-100 dark:shadow-blue-500/10"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="mt-8 rounded-2xl bg-slate-50/80 backdrop-blur-sm p-4 text-xs text-slate-500 dark:bg-zinc-800/50 dark:text-zinc-400">
          <p className="text-center font-semibold text-slate-700 dark:text-zinc-300 mb-1">
            Demo Credentials (Check .env.local)
          </p>
          <div className="flex justify-between">
            <span>Email:</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">admin@example.com</span>
          </div>
          <div className="flex justify-between mt-1">
            <span>Password:</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">123456</span>
          </div>
        </div>
      </div>
    </div>
  );
}