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
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-zinc-850 dark:bg-zinc-900">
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
                className="mt-2 block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-850 dark:text-white dark:focus:border-blue-500"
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
                className="mt-2 block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-850 dark:text-white dark:focus:border-blue-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 hover:shadow-blue-500/30 disabled:bg-blue-400 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="mt-8 rounded-2xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-zinc-850 dark:text-zinc-400">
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