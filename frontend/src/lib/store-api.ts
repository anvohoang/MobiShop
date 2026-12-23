import { cacheLife } from "next/cache";
import type { StoreCategory, StoreProduct } from "@/types/store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function readPublic<T>(path: string, noStore = false): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, noStore ? { cache: "no-store" } : {});
    if (!response.ok) return null;
    const result = await response.json() as { success: boolean; data: T };
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export async function getStoreProducts() {
  "use cache";
  cacheLife("minutes");
  return (await readPublic<StoreProduct[]>("/store/products")) ?? [];
}

export async function getStoreCategories() {
  "use cache";
  cacheLife("minutes");
  return (await readPublic<StoreCategory[]>("/store/categories")) ?? [];
}

export async function getStoreProduct(id: string) {
  return readPublic<StoreProduct>(`/store/products/${encodeURIComponent(id)}`, true);
}
