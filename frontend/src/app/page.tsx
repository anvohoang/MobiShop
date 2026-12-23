import Link from "next/link";
import { ArrowRight, Headphones, PackageCheck, ShieldCheck, Smartphone, Tablet, Watch } from "lucide-react";
import StoreHeader from "@/components/storefront/store-header";
import StoreProductCard from "@/components/storefront/store-product-card";
import { getStoreCategories, getStoreProducts } from "@/lib/store-api";

export const revalidate = 60;

const money = (value: number) => new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
}).format(value);

function categoryIcon(name: string) {
  const text = name.toLocaleLowerCase("vi-VN");
  if (text.includes("máy tính bảng") || text.includes("tablet")) return Tablet;
  if (text.includes("đồng hồ") || text.includes("watch")) return Watch;
  if (text.includes("phụ kiện")) return Headphones;
  return Smartphone;
}

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getStoreCategories(),
    getStoreProducts(),
  ]);
  const featured = products.slice(0, 8);

  return (
    <div className="min-h-screen bg-slate-50">
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-r from-slate-950 via-blue-900 to-blue-600 px-6 py-14 text-white shadow-xl sm:px-12 sm:py-20">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-blue-100">CHÀO MỪNG ĐẾN VỚI MOBISHOP</span>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">Khám phá thế giới công nghệ hiện đại</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-blue-100 sm:text-lg">Điện thoại, máy tính bảng và phụ kiện công nghệ. Tìm kiếm sản phẩm phù hợp với nhu cầu của bạn tại MobiShop.</p>
            <Link href="/store/products" className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-4 font-bold text-blue-900 transition hover:bg-blue-50">Khám phá sản phẩm <ArrowRight size={18} /></Link>
          </div>
          <Smartphone className="absolute -bottom-20 right-8 hidden h-80 w-80 rotate-12 text-white/10 lg:block" strokeWidth={1} />
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
        </section>

        <section id="policies" className="mt-7 grid gap-4 md:grid-cols-3">
          {[
            { title: "Sản phẩm chính hãng", text: "Thông tin sản phẩm rõ ràng", icon: ShieldCheck },
            { title: "Hỗ trợ giao hàng", text: "Phục vụ khách hàng thuận tiện", icon: PackageCheck },
            { title: "Hỗ trợ khách hàng", text: "Luôn sẵn sàng tư vấn", icon: Headphones },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.title} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"><span className="rounded-xl bg-blue-50 p-3 text-blue-600"><Icon size={25} /></span><span><strong className="block text-sm text-slate-900">{item.title}</strong><span className="mt-1 block text-sm text-slate-500">{item.text}</span></span></div>;
          })}
        </section>

        <section className="mt-14" id="categories">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-2xl font-extrabold text-slate-950">Danh mục sản phẩm</h2><p className="mt-2 text-sm text-slate-500">Lựa chọn nhóm sản phẩm bạn đang quan tâm.</p></div>
            <Link href="/store/categories" className="text-sm font-bold text-blue-700 hover:text-blue-900">Tất cả danh mục <ArrowRight className="ml-1 inline" size={15} /></Link>
          </div>
          {categories.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.slice(0, 8).map((category) => {
                const Icon = categoryIcon(category.name);
                return <Link key={category._id} href={`/store/products?category=${encodeURIComponent(category.name)}`} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"><span className="inline-flex rounded-2xl bg-blue-50 p-4 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white"><Icon size={28} /></span><h3 className="mt-4 font-bold text-slate-900">{category.name}</h3><p className="mt-2 line-clamp-2 text-sm text-slate-500">{category.description || "Khám phá các sản phẩm thuộc danh mục này."}</p></Link>;
              })}
            </div>
          ) : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Danh mục đang được cập nhật.</div>}
        </section>

        <section className="mt-14 pb-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-2xl font-extrabold text-slate-950">Sản phẩm nổi bật</h2><p className="mt-2 text-sm text-slate-500">Sản phẩm đang được kinh doanh tại MobiShop.</p></div>
            <Link href="/store/products" className="text-sm font-bold text-blue-700 hover:text-blue-900">Xem tất cả <ArrowRight className="ml-1 inline" size={15} /></Link>
          </div>
          {featured.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.map((product) => <StoreProductCard key={product._id} product={product} />)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><PackageCheck className="mx-auto text-slate-300" size={36} /><h3 className="mt-3 font-bold text-slate-800">Chưa có sản phẩm để hiển thị</h3><p className="mt-1 text-sm text-slate-500">Quản trị viên có thể thêm sản phẩm trong khu vực quản trị.</p><Link href="/admin" className="mt-4 inline-flex font-semibold text-blue-700">Mở trang quản trị</Link></div>}
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-slate-950 text-slate-300"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"><div><strong className="text-xl text-white">MobiShop</strong><p className="mt-1 text-sm">Nền tảng kinh doanh thiết bị di động.</p></div><p className="text-sm">© {new Date().getFullYear()} MobiShop. All rights reserved.</p></div></footer>
    </div>
  );
}
