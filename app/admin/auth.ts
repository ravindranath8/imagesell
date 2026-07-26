"use client";

import { ADMIN_AUTH_KEY } from "@/constants";

export function setAdminLoggedIn() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_AUTH_KEY, "true");
}

export function clearAdminLoggedIn() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_AUTH_KEY);
}

export function isAdminLoggedIn() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(ADMIN_AUTH_KEY) === "true";
}
