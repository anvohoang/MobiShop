"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/contexts/cart-context";
import type { StoreProduct } from "@/types/store";

export default function AddToCartButton({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!product.inStock) return;
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <button type="button" disabled={!product.inStock} onClick={handleAdd} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">
      {added ? <Check size={17} /> : <ShoppingBag size={17} />}
      {added ? "Đã thêm vào giỏ" : product.inStock ? "Thêm vào giỏ hàng" : "Hết hàng"}
    </button>
  );
}
