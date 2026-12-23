"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search, ShoppingBag, Smartphone } from "lucide-react";
import { useCart } from "@/contexts/cart-context";

export default function StoreHeader() {
  const router = useRouter();
  const { itemCount } = useCart();
  const [query, setQuery] = useState("");

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/store/products?q=${encodeURIComponent(value)}` : "/store/products");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Smartphone size={24} />
          </span>
          <span>
            <span className="block text-xl font-extrabold tracking-tight text-slate-950">MobiShop</span>
            <span className="hidden text-xs text-slate-500 sm:block">Công nghệ trong tầm tay</span>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="mx-auto hidden w-full max-w-xl md:block">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-blue-400 focus-within:bg-white">
            <Search size={19} className="shrink-0 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm điện thoại, máy tính bảng, phụ kiện..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              aria-label="Tìm kiếm sản phẩm"
            />
          </label>
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link href="/cart" className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700">
            <ShoppingBag size={19} />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[11px] font-bold text-white">{itemCount}</span>
          </Link>
          <Link href="/admin" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
            Quản trị
          </Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-7 overflow-x-auto px-4 pb-3 text-sm font-medium text-slate-600 sm:px-6 lg:px-8">
        <Link href="/store/categories" className="whitespace-nowrap hover:text-blue-700">Danh mục</Link>
        <Link href="/store/products" className="whitespace-nowrap hover:text-blue-700">Sản phẩm</Link>
        <Link href="/#policies" className="whitespace-nowrap hover:text-blue-700">Chính sách</Link>
      </div>

      <form onSubmit={submitSearch} className="px-4 pb-3 md:hidden">
        <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
          <Search size={18} className="text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm sản phẩm..." className="w-full bg-transparent text-sm outline-none" aria-label="Tìm kiếm sản phẩm" />
        </label>
      </form>
    </header>
  );
}
