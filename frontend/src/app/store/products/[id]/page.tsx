import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, PackageCheck, ShieldCheck } from "lucide-react";
import StoreHeader from "@/components/storefront/store-header";
import AddToCartButton from "@/components/storefront/store-product-actions";
import { getStoreProduct } from "@/lib/store-api";

const money = (value: number) => new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
}).format(value);

async function ProductDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getStoreProduct(id);
  if (!product) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/store/products" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"><ArrowLeft size={16} /> Quay lại sản phẩm</Link>
      <div className="mt-6 grid gap-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">
        <div className="flex min-h-72 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50 sm:min-h-[420px]">
          {product.imageUrl ? <div role="img" aria-label={product.name} className="h-full min-h-72 w-full bg-contain bg-center bg-no-repeat sm:min-h-[420px]" style={{ backgroundImage: `url("${product.imageUrl.replaceAll('"', '')}")` }} /> : <PackageCheck size={90} strokeWidth={1.2} className="text-blue-300" />}
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-sm font-bold uppercase tracking-wide text-blue-700">{product.brand}</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-slate-950">{product.name}</h1>
          {product.model && <p className="mt-2 text-slate-500">{product.model}</p>}
          <p className="mt-6 text-3xl font-black text-red-600">{money(product.sellingPrice)}</p>
          <p className={`mt-4 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${product.inStock ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{product.inStock ? "Đang có hàng" : "Tạm hết hàng"}</p>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600"><p className="flex items-center gap-2 font-semibold text-slate-800"><ShieldCheck size={18} className="text-blue-600" /> Thông tin sản phẩm</p><p className="mt-2 whitespace-pre-line">{product.description || "Sản phẩm được phân phối bởi MobiShop. Vui lòng liên hệ cửa hàng để được tư vấn thêm."}</p></div>
          <div className="mt-7"><AddToCartButton product={product} /></div>
        </div>
      </div>
    </main>
  );
}

export default function StoreProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <StoreHeader />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">Đang tải thông tin sản phẩm...</div>}>
        <ProductDetailContent params={params} />
      </Suspense>
    </div>
  );
}
