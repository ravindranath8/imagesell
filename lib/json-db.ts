import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import type { User, Order, Payment } from "@/types";

const dataDir = path.join(process.cwd(), "data");

async function ensureFile(filename: string): Promise<string> {
  await fs.mkdir(dataDir, { recursive: true });
  const filepath = path.join(dataDir, filename);
  try {
    await fs.access(filepath);
  } catch {
    await fs.writeFile(filepath, JSON.stringify([], null, 2), "utf-8");
  }
  return filepath;
}

// ─── JSON User Operations ────────────────────────────────────

export async function getJsonUsers(): Promise<User[]> {
  const filepath = await ensureFile("users.json");
  const content = await fs.readFile(filepath, "utf-8");
  return JSON.parse(content) as User[];
}

export async function getOrCreateJsonUser(email: string, name: string): Promise<User> {
  const users = await getJsonUsers();
  const normalizedEmail = email.trim().toLowerCase();
  
  let user = users.find((u) => u.email === normalizedEmail);
  if (!user) {
    user = {
      id: randomUUID(),
      email: normalizedEmail,
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    const filepath = path.join(dataDir, "users.json");
    await fs.writeFile(filepath, JSON.stringify(users, null, 2), "utf-8");
  } else if (name.trim() && !user.name) {
    user.name = name.trim();
    const filepath = path.join(dataDir, "users.json");
    await fs.writeFile(filepath, JSON.stringify(users, null, 2), "utf-8");
  }
  return user;
}

export async function getJsonUserById(id: string): Promise<User | null> {
  const users = await getJsonUsers();
  return users.find((u) => u.id === id) || null;
}

export async function getJsonUserByEmail(email: string): Promise<User | null> {
  const users = await getJsonUsers();
  return users.find((u) => u.email === email.trim().toLowerCase()) || null;
}

// ─── JSON Order Operations ───────────────────────────────────

export async function getJsonOrders(): Promise<Order[]> {
  const filepath = await ensureFile("orders.json");
  const content = await fs.readFile(filepath, "utf-8");
  return JSON.parse(content) as Order[];
}

export async function createJsonOrder(
  userId: string,
  imageId: string,
  amount: number
): Promise<Order> {
  const orders = await getJsonOrders();
  const newOrder: Order = {
    id: randomUUID(),
    userId,
    imageId,
    amount,
    currency: "INR",
    paymentId: null,
    razorpayOrderId: null,
    razorpayPaymentId: null,
    paymentStatus: "PENDING",
    createdAt: new Date().toISOString(),
  };
  
  orders.push(newOrder);
  const filepath = path.join(dataDir, "orders.json");
  await fs.writeFile(filepath, JSON.stringify(orders, null, 2), "utf-8");
  return newOrder;
}

export async function updateJsonOrder(
  id: string,
  data: Partial<Order>
): Promise<Order | null> {
  const orders = await getJsonOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;

  const updatedOrder = { ...orders[index], ...data };
  orders[index] = updatedOrder;
  
  const filepath = path.join(dataDir, "orders.json");
  await fs.writeFile(filepath, JSON.stringify(orders, null, 2), "utf-8");
  return updatedOrder;
}

export async function updateJsonOrderByRazorpayId(
  razorpayOrderId: string,
  data: Partial<Order>
): Promise<Order | null> {
  const orders = await getJsonOrders();
  const index = orders.findIndex((o) => o.razorpayOrderId === razorpayOrderId);
  if (index === -1) return null;

  const updatedOrder = { ...orders[index], ...data };
  orders[index] = updatedOrder;
  
  const filepath = path.join(dataDir, "orders.json");
  await fs.writeFile(filepath, JSON.stringify(orders, null, 2), "utf-8");
  return updatedOrder;
}

export async function getJsonOrderById(id: string): Promise<Order | null> {
  const orders = await getJsonOrders();
  return orders.find((o) => o.id === id) || null;
}

// ─── JSON Payment Operations ─────────────────────────────────

export async function getJsonPayments(): Promise<Payment[]> {
  const filepath = await ensureFile("payments.json");
  const content = await fs.readFile(filepath, "utf-8");
  return JSON.parse(content) as Payment[];
}

export async function createJsonPayment(
  orderId: string,
  razorpayPaymentId: string,
  razorpayOrderId: string,
  razorpaySignature: string,
  amount: number
): Promise<Payment> {
  const payments = await getJsonPayments();
  const newPayment: Payment = {
    id: randomUUID(),
    orderId,
    razorpayPaymentId,
    razorpayOrderId,
    razorpaySignature,
    amount,
    currency: "INR",
    method: "online",
    createdAt: new Date().toISOString(),
  };

  payments.push(newPayment);
  const filepath = path.join(dataDir, "payments.json");
  await fs.writeFile(filepath, JSON.stringify(payments, null, 2), "utf-8");
  return newPayment;
}
