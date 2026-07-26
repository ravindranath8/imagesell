// ─── Image types ─────────────────────────────────────────────

export type StoredImage = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  imageUrl: string;
  uploadDate: string;
};

export type ImageCreateInput = {
  title: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  imageUrl: string;
  uploadDate: string;
};

export type ImageUpdateInput = {
  title?: string;
  description?: string;
  price?: number;
  category?: string;
  tags?: string[];
  imageUrl?: string;
};

// ─── Payment types ───────────────────────────────────────────

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};

export type Order = {
  id: string;
  userId: string;
  imageId: string;
  amount: number;
  currency: string;
  paymentId: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  paymentStatus: PaymentStatus;
  createdAt: string;
  user?: User;
  image?: StoredImage;
};

export type Payment = {
  id: string;
  orderId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
  amount: number;
  currency: string;
  method: string | null;
  createdAt: string;
  order?: Order;
};

export type RazorpayOrderResponse = {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  customerName: string;
  customerEmail: string;
  imageTitle: string;
};

// ─── API response types ──────────────────────────────────────

export type ApiResponse<T = unknown> = {
  success: boolean;
  error?: string;
} & T;

export type ImagesResponse = ApiResponse<{ images: StoredImage[] }>;
export type ImageResponse = ApiResponse<{ image: StoredImage }>;
export type UploadResponse = ApiResponse<{ imageUrl?: string; metadata?: StoredImage }>;
export type LoginResponse = ApiResponse<{ message?: string }>;
export type CreateOrderResponse = ApiResponse<RazorpayOrderResponse>;
export type VerifyPaymentResponse = ApiResponse<{ orderId: string }>;
export type OrdersResponse = ApiResponse<{ orders: Order[] }>;
export type PurchaseCheckResponse = ApiResponse<{ purchased: boolean; orderId?: string }>;
