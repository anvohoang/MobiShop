import Link from "next/link";
import { Package } from "lucide-react";
import StoreHeader from "@/components/storefront/store-header";
import { getStoreCategories } from "@/lib/store-api";

export const revalidate = 60;

export default async function StoreCategoriesPage() {
  const categories = await getStoreCategories();
  return (
    <div className="min-h-screen bg-slate-50">
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">MobiShop</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Danh mục sản phẩm</h1>
        <p className="mt-2 text-slate-500">Chọn danh mục để khám phá các sản phẩm đang kinh doanh.</p>
        {categories.length ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{categories.map((category) => <Link key={category._id} href={`/store/products?category=${encodeURIComponent(category.name)}`} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"><span className="inline-flex rounded-2xl bg-blue-50 p-4 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"><Package size={30} /></span><h2 className="mt-5 text-lg font-bold text-slate-900">{category.name}</h2><p className="mt-2 text-sm text-slate-500">{category.description || "Khám phá các sản phẩm thuộc danh mục này."}</p><span className="mt-5 inline-flex font-semibold text-blue-700">Xem sản phẩm →</span></Link>)}</div> : <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Chưa có danh mục sản phẩm.</div>}
      </main>
    </div>
  );
}
