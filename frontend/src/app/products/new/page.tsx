
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";
import { createProduct } from "@/lib/product-api";

const productSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên sản phẩm").max(120),
  sku: z.string().trim().min(1, "Vui lòng nhập mã SKU"),
  brand: z.string().trim().min(1, "Vui lòng nhập thương hiệu"),
  model: z.string().optional(),
  category: z.enum(["phone", "tablet", "accessory", "smartwatch", "other"]),
  costPrice: z.number().min(0, "Giá nhập không được âm"),
  sellingPrice: z.number().min(0, "Giá bán không được âm"),
  stock: z.number().int().min(0, "Tồn kho phải là số nguyên không âm"),
  lowStockThreshold: z.number().int().min(0),
  description: z.string().max(1000, "Mô tả tối đa 1000 ký tự").optional(),
  isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

const fields =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function NewProductPage() {
  const router = useRouter();
  const { apiRequestWithAuth } = useAuth();
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      brand: "",
      model: "",
      category: "phone",
      costPrice: 0,
      sellingPrice: 0,
      stock: 0,
      lowStockThreshold: 5,
      description: "",
      isActive: true,
    },
  });

  const onSubmit = async (values: ProductFormValues) => {
    setSubmitError("");

    try {
      const response = await createProduct(apiRequestWithAuth, {
        ...values,
        sku: values.sku.trim().toUpperCase(),
      });

      // Chuyển sang trang chỉnh sửa để Admin có thể tải ảnh lên sau khi tạo.
      router.push(`/products/${response.data._id}/edit`);
      router.refresh();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Không thể tạo sản phẩm. Vui lòng thử lại.",
      );
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/products"
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 hover:bg-slate-50"
            aria-label="Quay lại danh sách sản phẩm"
          >
            <ArrowLeft size={19} />
          </Link>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Thêm sản phẩm
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Nhập thông tin thiết bị mới vào hệ thống.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <section>
            <h2 className="mb-4 font-bold text-slate-900">
              Thông tin cơ bản
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-slate-700">
                  Tên sản phẩm *
                </label>
                <input
                  {...register("name")}
                  placeholder="Ví dụ: iPhone 16 Pro Max"
                  className={fields}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Mã SKU *
                </label>
                <input
                  {...register("sku")}
                  placeholder="IP16PM-256"
                  className={fields}
                />
                {errors.sku && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.sku.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Thương hiệu *
                </label>
                <input
                  {...register("brand")}
                  placeholder="Apple, Samsung, Xiaomi..."
                  className={fields}
                />
                {errors.brand && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.brand.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Model
                </label>
                <input
                  {...register("model")}
                  placeholder="Ví dụ: 16 Pro Max 256GB"
                  className={fields}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Loại sản phẩm *
                </label>
                <select {...register("category")} className={fields}>
                  <option value="phone">Điện thoại</option>
                  <option value="tablet">Máy tính bảng</option>
                  <option value="accessory">Phụ kiện</option>
                  <option value="smartwatch">Đồng hồ thông minh</option>
                  <option value="other">Khác</option>
                </select>
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h2 className="mb-4 font-bold text-slate-900">
              Giá bán và kho hàng
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Giá nhập (VNĐ) *
                </label>
                <input
                  type="number"
                  min="0"
                  {...register("costPrice", { valueAsNumber: true })}
                  className={fields}
                />
                {errors.costPrice && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.costPrice.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Giá bán (VNĐ) *
                </label>
                <input
                  type="number"
                  min="0"
                  {...register("sellingPrice", { valueAsNumber: true })}
                  className={fields}
                />
                {errors.sellingPrice && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.sellingPrice.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Số lượng tồn kho *
                </label>
                <input
                  type="number"
                  min="0"
                  {...register("stock", { valueAsNumber: true })}
                  className={fields}
                />
                {errors.stock && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.stock.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Ngưỡng cảnh báo sắp hết
                </label>
                <input
                  type="number"
                  min="0"
                  {...register("lowStockThreshold", {
                    valueAsNumber: true,
                  })}
                  className={fields}
                />
                {errors.lowStockThreshold && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.lowStockThreshold.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <label className="text-sm font-medium text-slate-700">
              Mô tả sản phẩm
            </label>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Thông tin chi tiết về sản phẩm..."
              className={`${fields} resize-y`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">
                {errors.description.message}
              </p>
            )}

            <label className="mt-5 flex items-center gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                {...register("isActive")}
                className="h-4 w-4 accent-blue-600"
              />
              Đang kinh doanh
            </label>
          </section>

          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {submitError}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <Link
              href="/products"
              className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {isSubmitting ? "Đang lưu..." : "Lưu sản phẩm"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
