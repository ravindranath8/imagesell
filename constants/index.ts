// ─── Image categories ────────────────────────────────────────

export const IMAGE_CATEGORIES = [
  "Nature",
  "Architecture",
  "People",
  "Technology",
  "Abstract",
  "Food",
  "Travel",
  "Animals",
  "Business",
  "Other",
] as const;

export type ImageCategory = (typeof IMAGE_CATEGORIES)[number];

// ─── File validation ─────────────────────────────────────────

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_EXTENSIONS_LABEL = "JPG, JPEG, PNG, WEBP";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGE_SIZE_LABEL = "5 MB";

// ─── Navigation ──────────────────────────────────────────────

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/images" },
  { label: "Categories", href: "/images?showCategories=true" },
  { label: "My Purchases", href: "/purchases" },
] as const;

// ─── Auth ────────────────────────────────────────────────────

export const AUTH_COOKIE_NAME = "admin_session";
export const ADMIN_AUTH_KEY = "adminLoggedIn"; // localStorage key for client-side

// ─── Payment ─────────────────────────────────────────────────

export const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

export type PaymentStatusType = (typeof PAYMENT_STATUSES)[number];

export const CUSTOMER_EMAIL_KEY = "pixelvault_customer_email"; // localStorage key
export const CUSTOMER_NAME_KEY = "pixelvault_customer_name"; // localStorage key
