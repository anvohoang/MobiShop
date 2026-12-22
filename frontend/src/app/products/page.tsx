
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  Smartphone,
  Package,
  AlertCircle,
  Boxes,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
} from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";
import { getProducts, deleteProduct } from "@/lib/product-api";
import type { Product } from "@/types/product";

const categoryLabels: Record<string, string> = {
  phone: "Điện thoại",
  tablet: "Máy tính bảng",
  accessory: "Phụ kiện",
  smartwatch: "Đồng hồ thông minh",
  other: "Khác",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);

function getCategoryName(product: Product) {
  if (
    typeof product.categoryRef === "object" &&
    product.categoryRef !== null
  ) {
    return product.categoryRef.name;
  }

  return categoryLabels[product.category] || "Chưa phân loại";
}

function getStockStatus(product: Product) {
  if (product.stock === 0) {
    return { label: "Hết hàng", style: "bg-red-50 text-red-600" };
  }

  if (product.stock <= product.lowStockThreshold) {
    return {
      label: "Sắp hết hàng",
      style: "bg-orange-50 text-orange-600",
    };
  }

  return {
    label: "Còn hàng",
    style: "bg-emerald-50 text-emerald-700",
  };
}

export default function ProductsPage() {
  const { apiRequestWithAuth, user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchProducts = useCallback(
    () => getProducts(apiRequestWithAuth),
    [apiRequestWithAuth],
  );

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchProducts();
      setProducts(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách sản phẩm.",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  useEffect(() => {
    let cancelled = false;

    fetchProducts()
      .then((response) => {
        if (!cancelled) setProducts(response.data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách sản phẩm.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchProducts]);

  const categories = useMemo(
    () => Array.from(new Set(products.map(getCategoryName))),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        product.sku.toLowerCase().includes(keyword) ||
        product.brand.toLowerCase().includes(keyword) ||
        (product.model || "").toLowerCase().includes(keyword);

      const matchesCategory =
        category === "all" || getCategoryName(product) === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const lowStockCount = products.filter(
    (product) => product.stock <= product.lowStockThreshold,
  ).length;

  const activeCount = products.filter(
    (product) => product.isActive,
  ).length;

  // Xóa sản phẩm thông qua API, chỉ Admin mới được phép
  const handleDelete = async () => {
    if (!deleteTarget || !isAdmin) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteProduct(apiRequestWithAuth, deleteTarget._id);

      setProducts((current) =>
        current.filter((item) => item._id !== deleteTarget._id),
      );

      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Không thể xóa sản phẩm.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Quản lý sản phẩm
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý danh sách điện thoại và thiết bị của cửa hàng.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/products/new"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Thêm sản phẩm
            </Link>

            <button
              type="button"
              onClick={() => void loadProducts()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Làm mới
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Tổng sản phẩm</p>
              <Package className="text-blue-600" size={22} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {products.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Đang kinh doanh</p>
              <Boxes className="text-emerald-600" size={22} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Sản phẩm sắp hết</p>
              <AlertCircle className="text-orange-500" size={22} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {lowStockCount}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={19} className="shrink-0 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm theo tên, mã SKU hoặc thương hiệu..."
                className="w-full py-3 text-sm text-slate-700 outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="all">Tất cả danh mục</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="m-5 rounded-xl border border-red-200 bg-red-50 p-4"
            >
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => void loadProducts()}
                className="mt-2 text-sm font-semibold text-red-700 underline"
              >
                Thử tải lại
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Sản phẩm</th>
                  <th className="px-5 py-4 font-semibold">Mã SKU</th>
                  <th className="px-5 py-4 font-semibold">Danh mục</th>
                  <th className="px-5 py-4 font-semibold">Giá bán</th>
                  <th className="px-5 py-4 font-semibold">Tồn kho</th>
                  <th className="px-5 py-4 font-semibold">Trạng thái</th>
                  <th className="px-5 py-4 font-semibold">Thao tác</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                      Đang tải danh sách sản phẩm...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <Smartphone
                        size={35}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-medium text-slate-700">
                        {error
                          ? "Không thể hiển thị dữ liệu"
                          : "Không tìm thấy sản phẩm"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {error
                          ? "Kiểm tra kết nối backend và đăng nhập."
                          : "Thử thay đổi từ khóa hoặc danh mục lọc."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const stockStatus = getStockStatus(product);

                    return (
                      <tr key={product._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <Smartphone size={21} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">
                                {product.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {product.brand} {product.model || ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-600">
                          {product.sku}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {getCategoryName(product)}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {formatCurrency(product.sellingPrice)}
                        </td>

                        <td className="px-5 py-4 text-slate-700">
                          {product.stock}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${stockStatus.style}`}
                            >
                              {stockStatus.label}
                            </span>
                            {!product.isActive && (
                              <span className="text-xs text-slate-400">
                                Ngừng kinh doanh
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/products/${product._id}/edit`}
                              aria-label={`Chỉnh sửa ${product.name}`}
                              className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={16} />
                            </Link>

                            {isAdmin && (
                              <button
                                type="button"
                                aria-label={`Xóa ${product.name}`}
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteTarget(product);
                                }}
                                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Hiển thị {filteredProducts.length} / {products.length} sản phẩm
          </div>
        </section>

        {/* Hộp thoại xác nhận xóa */}
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-product-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 size={21} />
                </div>

                <button
                  type="button"
                  aria-label="Đóng hộp thoại"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <h2
                id="delete-product-title"
                className="text-lg font-bold text-slate-900"
              >
                Xác nhận xóa sản phẩm
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Bạn có chắc chắn muốn xóa sản phẩm{" "}
                <strong className="text-slate-800">
                  {deleteTarget.name}
                </strong>
                ? Thao tác này không thể hoàn tác.
              </p>

              {deleteError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600"
                >
                  {deleteError}
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Hủy
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {deleting && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  {deleting ? "Đang xóa..." : "Xóa sản phẩm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
