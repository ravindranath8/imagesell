import { defineConfig } from "prisma/config";
import fs from "node:fs";
import path from "node:path";

// Prisma CLI auto-loads .env, but Next.js projects often store variables in .env.local
const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  if (typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(envLocalPath);
    } catch {}
  }
  if (!process.env.DATABASE_URL) {
    const envContent = fs.readFileSync(envLocalPath, "utf-8");
    for (const line of envContent.split("\n")) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
        const [key, ...values] = trimmed.split("=");
        const value = values.join("=").replace(/^["']|["']$/g, "");
        if (key.trim() && !process.env[key.trim()]) {
          process.env[key.trim()] = value.trim();
        }
      }
    }
  }
}

export default defineConfig({
  schema: "./prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL || "",
  },
});

