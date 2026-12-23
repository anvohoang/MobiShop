import Link from "next/link";
import { Package, ShoppingBag } from "lucide-react";
import type { StoreProduct } from "@/types/store";

export const formatVnd = (amount: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(amount);

export default function ProductCard({ product }: { product: StoreProduct }) {
  return (
    <Link href={`/store/products/${product._id}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl">
      <div className="flex h-52 items-center justify-center bg-slate-50 p-5">
        {product.imageUrl ? <div role="img" aria-label={product.name} className="h-full w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${product.imageUrl}")` }} /> : <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-blue-50 text-blue-500"><Package size={56}/></div>}
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{product.brand}</p>
        <h3 className="mt-2 min-h-12 line-clamp-2 font-semibold text-slate-900 group-hover:text-blue-700">{product.name}</h3>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-lg font-extrabold text-red-600">{formatVnd(product.sellingPrice)}</span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.inStock ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{product.inStock ? "Còn hàng" : "Tạm hết"}</span>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-blue-600"><ShoppingBag size={16}/> Xem chi tiết</div>
      </div>
    </Link>
  );
}
