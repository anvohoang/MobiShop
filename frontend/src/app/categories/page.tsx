
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Tag,
  X,
  Loader2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/category-api";

import type { Category } from "@/types/category";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên danh mục")
    .max(80, "Tên danh mục tối đa 80 ký tự"),
  description: z
    .string()
    .max(500, "Mô tả tối đa 500 ký tự"),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const defaultValues: CategoryFormValues = {
  name: "",
  description: "",
  isActive: true,
};

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function CategoriesPage() {
  const { apiRequestWithAuth, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(
    () => getCategories(apiRequestWithAuth),
    [apiRequestWithAuth],
  );

  const reloadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchCategories();
      setCategories(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách danh mục.",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchCategories]);

  // Tải danh mục khi mở trang
  useEffect(() => {
    let cancelled = false;

    fetchCategories()
      .then((response) => {
        if (!cancelled) {
          setCategories(response.data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách danh mục.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchCategories]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues,
  });

  // Mở form thêm danh mục
  const openCreateModal = () => {
    setEditingCategory(null);
    reset(defaultValues);
    setError("");
    setModalOpen(true);
  };

  // Mở form chỉnh sửa
  const openEditModal = (category: Category) => {
    setEditingCategory(category);

    reset({
      name: category.name,
      description: category.description || "",
      isActive: category.isActive,
    });

    setError("");
    setModalOpen(true);
  };

  // Thêm hoặc cập nhật danh mục
  const onSubmit = async (values: CategoryFormValues) => {
    setError("");

    try {
      if (editingCategory) {
        await updateCategory(
          apiRequestWithAuth,
          editingCategory._id,
          values,
        );
      } else {
        await createCategory(apiRequestWithAuth, values);
      }

      setModalOpen(false);
      setEditingCategory(null);

      await reloadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể lưu danh mục.",
      );
    }
  };

  // Xóa danh mục
  const handleDelete = async () => {
    if (!deleteTarget || !isAdmin) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteCategory(
        apiRequestWithAuth,
        deleteTarget._id,
      );

      setCategories((current) =>
        current.filter(
          (item) => item._id !== deleteTarget._id,
        ),
      );

      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const payload = err.payload as
          | { productCount?: number }
          | null;

        const count = payload?.productCount;

        setDeleteError(
          typeof count === "number"
            ? `Danh mục này đang được sử dụng bởi ${count} sản phẩm. Hãy chuyển các sản phẩm sang danh mục khác trước khi xóa.`
            : "Không thể xóa danh mục vì đang có sản phẩm sử dụng.",
        );
      } else {
        setDeleteError(
          err instanceof Error
            ? err.message
            : "Không thể xóa danh mục.",
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  // Tìm kiếm danh mục
  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return categories.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        (item.description || "").toLowerCase().includes(keyword),
    );
  }, [categories, search]);

  const activeCount = categories.filter(
    (item) => item.isActive,
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Tiêu đề */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Quản lý danh mục
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Phân loại các sản phẩm trong cửa hàng MobiShop.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={18} />
                Thêm danh mục
              </button>
            )}

            <button
              type="button"
              onClick={() => void reloadCategories()}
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

        {/* Thống kê */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Tổng danh mục
              </p>
              <Tag className="text-blue-600" size={22} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {categories.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Đang hoạt động
              </p>
              <Tag className="text-emerald-600" size={22} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {activeCount}
            </p>
          </div>
        </div>

        {/* Danh sách */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={19} className="text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm tên hoặc mô tả danh mục..."
                className="w-full py-3 text-sm outline-none"
              />
            </div>
          </div>

          {error && !modalOpen && (
            <div
              role="alert"
              className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">
                    Tên danh mục
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Mô tả
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Trạng thái
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      Đang tải danh mục...
                    </td>
                  </tr>
                ) : filteredCategories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center"
                    >
                      <Tag
                        size={32}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-medium text-slate-700">
                        Không tìm thấy danh mục
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((item) => (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {item.name}
                      </td>

                      <td className="max-w-xs px-5 py-4 text-slate-500">
                        {item.description || "Chưa có mô tả"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {item.isActive
                            ? "Đang hoạt động"
                            : "Ngừng hoạt động"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {isAdmin ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              aria-label={`Sửa ${item.name}`}
                              className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setDeleteTarget(item);
                              }}
                              aria-label={`Xóa ${item.name}`}
                              className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Chỉ Admin được thao tác
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Hiển thị {filteredCategories.length} / {categories.length} danh mục
          </div>
        </section>

        {/* Modal thêm và chỉnh sửa */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-form-title"
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2
                    id="category-form-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    {editingCategory
                      ? "Chỉnh sửa danh mục"
                      : "Thêm danh mục mới"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Nhập thông tin danh mục sản phẩm.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Đóng"
                  onClick={() => setModalOpen(false)}
                  disabled={isSubmitting}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Tên danh mục *
                  </label>
                  <input
                    {...register("name")}
                    placeholder="Ví dụ: Điện thoại Apple"
                    className={fieldClass}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Mô tả
                  </label>
                  <textarea
                    {...register("description")}
                    rows={4}
                    placeholder="Mô tả về danh mục..."
                    className={`${fieldClass} resize-y`}
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <label className="flex items-center gap-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    {...register("isActive")}
                    className="h-4 w-4 accent-blue-600"
                  />
                  Danh mục đang hoạt động
                </label>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {isSubmitting && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    {isSubmitting
                      ? "Đang lưu..."
                      : editingCategory
                        ? "Lưu thay đổi"
                        : "Tạo danh mục"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal xác nhận xóa */}
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-category-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 size={21} />
                </div>

                <button
                  type="button"
                  aria-label="Đóng"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <h2
                id="delete-category-title"
                className="text-lg font-bold text-slate-900"
              >
                Xác nhận xóa danh mục
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Bạn có chắc chắn muốn xóa danh mục{" "}
                <strong className="text-slate-800">
                  {deleteTarget.name}
                </strong>
                ?
              </p>

              {deleteError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {deleteError}
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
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
                  {deleting ? "Đang xóa..." : "Xóa danh mục"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
