import { Suspense } from "react";
import StoreHeader from "@/components/storefront/store-header";
import ProductsList from "@/components/storefront/products-list";
import { getStoreProducts } from "@/lib/store-api";

async function ProductCatalogResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const products = await getStoreProducts();
  const initialQuery = params.q || "";
  const initialCategory = params.category || "";

  return (
    <ProductsList
      key={`${initialQuery}::${initialCategory}`}
      products={products}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
    />
  );
}

export default function StoreProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Danh mục sản phẩm</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Khám phá sản phẩm</h1>
          <p className="mt-2 text-slate-500">Tìm thiết bị phù hợp theo thương hiệu và ngân sách.</p>
        </div>
        <Suspense fallback={<div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Đang tải danh sách sản phẩm...</div>}>
          <ProductCatalogResults searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
