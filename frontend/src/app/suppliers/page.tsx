
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Building2,
  X,
  Loader2,
  Phone,
  Mail,
  UserRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "@/lib/supplier-api";

import type { Supplier } from "@/types/supplier";

const supplierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên nhà cung cấp")
    .max(150, "Tên tối đa 150 ký tự"),

  code: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập mã nhà cung cấp"),

  contactPerson: z
    .string()
    .trim()
    .max(120, "Tên người liên hệ tối đa 120 ký tự"),

  phone: z
    .string()
    .trim()
    .regex(
      /^[0-9+\-\s()]{9,15}$/,
      "Số điện thoại phải có từ 9 đến 15 ký tự hợp lệ",
    ),

  email: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "Email không hợp lệ",
    ),

  address: z
    .string()
    .trim()
    .max(255, "Địa chỉ tối đa 255 ký tự"),

  description: z
    .string()
    .trim()
    .max(1000, "Mô tả tối đa 1000 ký tự"),

  isActive: z.boolean(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

const defaultValues: SupplierFormValues = {
  name: "",
  code: "",
  contactPerson: "",
  phone: "",
  email: "",
  address: "",
  description: "",
  isActive: true,
};

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function SuppliersPage() {
  const { apiRequestWithAuth, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] =
    useState<Supplier | null>(null);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Supplier | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchSuppliers = useCallback(
    () => getSuppliers(apiRequestWithAuth),
    [apiRequestWithAuth],
  );

  // Tải lại danh sách nhà cung cấp
  const reloadSuppliers = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await fetchSuppliers();
      setSuppliers(response.data);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách nhà cung cấp.",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchSuppliers]);

  // Chỉ tải dữ liệu khi người dùng là Admin
  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    fetchSuppliers()
      .then((response) => {
        if (!cancelled) {
          setSuppliers(response.data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách nhà cung cấp.",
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
  }, [fetchSuppliers, isAdmin]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues,
  });

  // Mở form thêm nhà cung cấp
  const openCreateModal = () => {
    setEditingSupplier(null);
    reset(defaultValues);
    setFormError("");
    setModalOpen(true);
  };

  // Mở form chỉnh sửa nhà cung cấp
  const openEditModal = (supplier: Supplier) => {
    setEditingSupplier(supplier);

    reset({
      name: supplier.name,
      code: supplier.code,
      contactPerson: supplier.contactPerson || "",
      phone: supplier.phone,
      email: supplier.email || "",
      address: supplier.address || "",
      description: supplier.description || "",
      isActive: supplier.isActive,
    });

    setFormError("");
    setModalOpen(true);
  };

  // Thêm hoặc cập nhật nhà cung cấp
  const onSubmit = async (values: SupplierFormValues) => {
    setFormError("");

    const payload = {
      ...values,
      code: values.code.trim().toUpperCase(),
      phone: values.phone.trim(),
      email: values.email.trim().toLowerCase(),
    };

    try {
      if (editingSupplier) {
        await updateSupplier(
          apiRequestWithAuth,
          editingSupplier._id,
          payload,
        );
      } else {
        await createSupplier(apiRequestWithAuth, payload);
      }

      setModalOpen(false);
      setEditingSupplier(null);

      await reloadSuppliers();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Không thể lưu thông tin nhà cung cấp.",
      );
    }
  };

  // Xóa nhà cung cấp
  const handleDelete = async () => {
    if (!deleteTarget || !isAdmin) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteSupplier(
        apiRequestWithAuth,
        deleteTarget._id,
      );

      setSuppliers((current) =>
        current.filter(
          (item) => item._id !== deleteTarget._id,
        ),
      );

      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Không thể xóa nhà cung cấp.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // Tìm kiếm nhà cung cấp
  const filteredSuppliers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return suppliers.filter((supplier) => {
      return (
        supplier.name.toLowerCase().includes(keyword) ||
        supplier.code.toLowerCase().includes(keyword) ||
        (supplier.contactPerson || "")
          .toLowerCase()
          .includes(keyword) ||
        supplier.phone.toLowerCase().includes(keyword) ||
        (supplier.email || "").toLowerCase().includes(keyword)
      );
    });
  }, [suppliers, search]);

  const activeCount = suppliers.filter(
    (supplier) => supplier.isActive,
  ).length;

  // Backend yêu cầu Admin cho toàn bộ Supplier API
  if (!isAdmin) {
    return (
      <AppShell>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="max-w-md rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
            <Building2
              size={38}
              className="mx-auto mb-4 text-amber-500"
            />
            <h1 className="text-xl font-bold text-slate-900">
              Không có quyền truy cập
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Chức năng quản lý nhà cung cấp chỉ dành cho tài khoản
              Admin. Vui lòng đăng nhập bằng tài khoản có quyền phù hợp.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Tiêu đề và chức năng */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Quản lý nhà cung cấp
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý thông tin các đơn vị cung cấp hàng cho MobiShop.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Thêm nhà cung cấp
            </button>

            <button
              type="button"
              onClick={() => void reloadSuppliers()}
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
                Tổng nhà cung cấp
              </p>
              <Building2 size={22} className="text-blue-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {suppliers.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Đang hợp tác
              </p>
              <Building2 size={22} className="text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {activeCount}
            </p>
          </div>
        </div>

        {/* Danh sách nhà cung cấp */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={19} className="text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm tên, mã, người liên hệ hoặc số điện thoại..."
                className="w-full py-3 text-sm outline-none"
              />
            </div>
          </div>

          {loadError && (
            <div
              role="alert"
              className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {loadError}
              <button
                type="button"
                onClick={() => void reloadSuppliers()}
                className="ml-2 font-semibold underline"
              >
                Thử lại
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">
                    Nhà cung cấp
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Mã
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Người liên hệ
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Điện thoại
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Email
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
                      colSpan={7}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      Đang tải danh sách nhà cung cấp...
                    </td>
                  </tr>
                ) : filteredSuppliers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center"
                    >
                      <Building2
                        size={35}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-medium text-slate-700">
                        Không tìm thấy nhà cung cấp
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Thử thay đổi từ khóa tìm kiếm.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map((supplier) => (
                    <tr
                      key={supplier._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Building2 size={20} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {supplier.name}
                            </p>
                            <p className="mt-1 max-w-[190px] truncate text-xs text-slate-400">
                              {supplier.address || "Chưa cập nhật địa chỉ"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {supplier.code}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <UserRound size={15} className="text-slate-400" />
                          {supplier.contactPerson || "Chưa cập nhật"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <Phone size={15} className="text-slate-400" />
                          {supplier.phone}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <Mail size={15} className="text-slate-400" />
                          {supplier.email || "Chưa cập nhật"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            supplier.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {supplier.isActive
                            ? "Đang hợp tác"
                            : "Ngừng hợp tác"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Sửa ${supplier.name}`}
                            onClick={() => openEditModal(supplier)}
                            className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            aria-label={`Xóa ${supplier.name}`}
                            onClick={() => {
                              setDeleteError("");
                              setDeleteTarget(supplier);
                            }}
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Hiển thị {filteredSuppliers.length} / {suppliers.length} nhà cung cấp
          </div>
        </section>

        {/* Modal thêm hoặc chỉnh sửa */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="supplier-form-title"
              className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2
                    id="supplier-form-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    {editingSupplier
                      ? "Chỉnh sửa nhà cung cấp"
                      : "Thêm nhà cung cấp mới"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Nhập đầy đủ thông tin nhà cung cấp.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Đóng"
                  disabled={isSubmitting}
                  onClick={() => setModalOpen(false)}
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
                    Tên nhà cung cấp *
                  </label>
                  <input
                    {...register("name")}
                    placeholder="Ví dụ: Công ty TNHH Thiết bị ABC"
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
                    Mã nhà cung cấp *
                  </label>
                  <input
                    {...register("code")}
                    placeholder="Ví dụ: SUP001"
                    className={fieldClass}
                  />
                  {errors.code && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.code.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Người liên hệ
                  </label>
                  <input
                    {...register("contactPerson")}
                    placeholder="Họ tên người phụ trách"
                    className={fieldClass}
                  />
                  {errors.contactPerson && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.contactPerson.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Số điện thoại *
                  </label>
                  <input
                    {...register("phone")}
                    type="tel"
                    placeholder="0901234567"
                    className={fieldClass}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="supplier@example.com"
                    className={fieldClass}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Địa chỉ
                  </label>
                  <input
                    {...register("address")}
                    placeholder="Địa chỉ nhà cung cấp"
                    className={fieldClass}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Mô tả
                  </label>
                  <textarea
                    {...register("description")}
                    rows={3}
                    placeholder="Thông tin thêm về nhà cung cấp..."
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
                  Đang hợp tác
                </label>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {formError}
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
                      : editingSupplier
                        ? "Lưu thay đổi"
                        : "Tạo nhà cung cấp"}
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
              aria-labelledby="delete-supplier-title"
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
                id="delete-supplier-title"
                className="text-lg font-bold text-slate-900"
              >
                Xác nhận xóa nhà cung cấp
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Bạn có chắc chắn muốn xóa nhà cung cấp{" "}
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
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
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
                  {deleting ? "Đang xóa..." : "Xóa nhà cung cấp"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
