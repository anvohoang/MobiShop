"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import StoreProductCard from "./store-product-card";
import type { StoreProduct } from "@/types/store";

const priceRanges = [
  { value: "all", label: "Tất cả mức giá" },
  { value: "under2", label: "Dưới 2 triệu" },
  { value: "2to5", label: "2 – 5 triệu" },
  { value: "5to10", label: "5 – 10 triệu" },
  { value: "over10", label: "Trên 10 triệu" },
];

const categoryNamesByType: Record<string, string> = {
  phone: "Điện thoại",
  tablet: "Máy tính bảng",
  accessory: "Phụ kiện",
  smartwatch: "Đồng hồ thông minh",
  other: "Khác",
};

const normalize = (value: string) => value.trim().toLocaleLowerCase("vi-VN");

export default function ProductsList({
  products,
  initialQuery,
  initialCategory,
}: {
  products: StoreProduct[];
  initialQuery: string;
  initialCategory: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [brand, setBrand] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [category, setCategory] = useState(initialCategory);

  const filtered = useMemo(() => products.filter((product) => {
    const haystack = `${product.name} ${product.brand} ${product.model || ""}`.toLocaleLowerCase("vi-VN");
    const matchesQuery = haystack.includes(normalize(query));
    const matchesBrand = brand === "all" || normalize(product.brand) === brand;

    const populatedCategoryName =
      typeof product.categoryRef === "object" && product.categoryRef
        ? product.categoryRef.name || ""
        : "";
    const legacyCategoryName = categoryNamesByType[product.category || ""] || "";
    const selectedCategory = normalize(category);
    const matchesCategory =
      !selectedCategory ||
      [populatedCategoryName, legacyCategoryName].some(
        (name) => name && normalize(name) === selectedCategory,
      );

    const price = product.sellingPrice;
    const matchesPrice = priceRange === "all" ||
      (priceRange === "under2" && price < 2_000_000) ||
      (priceRange === "2to5" && price >= 2_000_000 && price < 5_000_000) ||
      (priceRange === "5to10" && price >= 5_000_000 && price <= 10_000_000) ||
      (priceRange === "over10" && price > 10_000_000);

    return matchesQuery && matchesBrand && matchesCategory && matchesPrice;
  }), [products, query, brand, category, priceRange]);

  const clearFilters = () => {
    setQuery("");
    setBrand("all");
    setPriceRange("all");
    setCategory("");
  };

  return (
    <>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
          <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-3"><Search size={18} className="text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tên sản phẩm, thương hiệu..." className="w-full text-sm outline-none" /></label>
          <label className="flex items-center gap-2 text-sm"><span className="font-semibold text-slate-700">Thương hiệu</span><select value={brand} onChange={(event) => setBrand(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3"><option value="all">Tất cả</option><option value="samsung">Samsung</option><option value="apple">Apple</option><option value="xiaomi">Xiaomi</option></select></label>
          <label className="flex items-center gap-2 text-sm"><span className="font-semibold text-slate-700">Khoảng giá</span><select value={priceRange} onChange={(event) => setPriceRange(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3">{priceRanges.map((range) => <option key={range.value} value={range.value}>{range.label}</option>)}</select></label>
        </div>
        {category && <div className="mt-4 flex flex-wrap items-center gap-2 text-sm"><span className="text-slate-500">Danh mục:</span><span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700">{category}</span><button type="button" onClick={() => setCategory("")} className="text-blue-700 hover:underline">Bỏ lọc</button></div>}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4"><span className="inline-flex items-center gap-2 text-sm text-slate-500"><SlidersHorizontal size={16} /> {filtered.length} sản phẩm phù hợp</span><button type="button" onClick={clearFilters} className="text-sm font-semibold text-blue-700 hover:underline">Xóa bộ lọc</button></div>
      </section>

      {filtered.length ? <section className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{filtered.map((product) => <StoreProductCard key={product._id} product={product} />)}</section> : <div className="mt-7 rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center"><Search className="mx-auto text-slate-300" size={40} /><h2 className="mt-4 text-lg font-bold text-slate-800">Không tìm thấy sản phẩm phù hợp.</h2><p className="mt-2 text-sm text-slate-500">Hãy thử thay đổi từ khóa hoặc bộ lọc.</p></div>}
    </>
  );
}
