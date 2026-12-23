import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";
import type { StoreProduct } from "@/types/store";
import AddToCartButton from "./store-product-actions";

const money = (value: number) => new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
}).format(value);

export default function StoreProductCard({ product }: { product: StoreProduct }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
      <Link href={`/store/products/${product._id}`} className="block">
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50">
          {product.imageUrl ? (
            <div role="img" aria-label={product.name} className="h-full w-full bg-contain bg-center bg-no-repeat transition duration-500 group-hover:scale-105" style={{ backgroundImage: `url("${product.imageUrl.replaceAll('"', '')}")` }} />
          ) : (
            <Package size={54} strokeWidth={1.2} className="text-blue-300" />
          )}
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${product.inStock ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
            {product.inStock ? "Còn hàng" : "Tạm hết hàng"}
          </span>
        </div>
        <div className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{product.brand}</p>
          <h3 className="mt-1 line-clamp-2 min-h-11 font-semibold text-slate-900 group-hover:text-blue-700">{product.name}</h3>
          {product.model && <p className="mt-1 truncate text-xs text-slate-500">{product.model}</p>}
          <p className="mt-3 text-lg font-extrabold text-red-600">{money(product.sellingPrice)}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">Xem chi tiết <ArrowRight size={15} /></span>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
