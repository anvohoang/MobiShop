import type { StoreCategory, StoreProduct } from "@/types/store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function readPublic<T>(path: string, noStore = false): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, noStore
      ? { cache: "no-store" }
      : { next: { revalidate: 60 } },
    );
    if (!response.ok) return null;
    const result = await response.json() as { success: boolean; data: T };
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export async function getStoreProducts() {
  return (await readPublic<StoreProduct[]>("/store/products")) ?? [];
}

export async function getStoreCategories() {
  return (await readPublic<StoreCategory[]>("/store/categories")) ?? [];
}

export async function getStoreProduct(id: string) {
  return readPublic<StoreProduct>(`/store/products/${encodeURIComponent(id)}`, true);
}
