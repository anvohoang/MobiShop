"use client";

import { useCart } from "@/contexts/cart-context";
import type { StoreProduct } from "@/types/store";

export default function StoreProductDetailActions({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();
  return (
    <button type="button" disabled={!product.inStock} onClick={() => addItem(product)} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">
      {product.inStock ? "Thêm vào giỏ hàng" : "Tạm hết hàng"}
    </button>
  );
}
