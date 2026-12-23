"use client";

import Link from "next/link";
import { ShoppingBag, Smartphone } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";

export default function StoreHeader() {
  const { user } = useAuth();
  const { itemCount } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white"><Smartphone size={26}/></span>
          <span><strong className="block text-xl font-extrabold text-slate-950">MobiShop</strong><small className="text-xs text-slate-500">Công nghệ trong tầm tay</small></span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          <Link href="/store/categories" className="text-sm font-medium text-slate-700 hover:text-blue-600">Danh mục</Link>
          <Link href="/store/products" className="text-sm font-medium text-slate-700 hover:text-blue-600">Sản phẩm</Link>
          <a href="#footer" className="text-sm font-medium text-slate-700 hover:text-blue-600">Chính sách</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/cart" aria-label="Giỏ hàng" className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
            <ShoppingBag size={20}/>{itemCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{itemCount}</span>}
          </Link>
          <Link href={user ? "/admin" : "/login"} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Quản trị</Link>
        </div>
      </div>
      <nav className="flex gap-6 border-t border-slate-100 px-4 py-3 text-sm md:hidden"><Link href="/store/categories">Danh mục</Link><Link href="/store/products">Sản phẩm</Link><Link href="/cart">Giỏ hàng ({itemCount})</Link></nav>
    </header>
  );
}
