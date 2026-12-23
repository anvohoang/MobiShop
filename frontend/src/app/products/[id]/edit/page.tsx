
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import ProductImageUpload from "@/components/products/product-image-upload";
import { useAuth } from "@/contexts/auth-context";
import {
  getProductById,
  updateProduct,
} from "@/lib/product-api";

const productSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên sản phẩm").max(120),
  sku: z.string().trim().min(1, "Vui lòng nhập mã SKU"),
  brand: z.string().trim().min(1, "Vui lòng nhập thương hiệu"),
  model: z.string().optional(),
  category: z.enum([
    "phone",
    "tablet",
    "accessory",
    "smartwatch",
    "other",
  ]),
  costPrice: z.number().min(0, "Giá nhập không được âm"),
  sellingPrice: z.number().min(0, "Giá bán không được âm"),
  stock: z.number().int().min(0, "Tồn kho phải là số nguyên không âm"),
  lowStockThreshold: z.number().int().min(0),
  description: z.string().max(1000).optional(),
  isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function EditProductForm() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const router = useRouter();
  const { apiRequestWithAuth, user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const {
    register,
    handleSubmit,
    reset,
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

  // Lấy thông tin sản phẩm theo ID
  const fetchProduct = useCallback(
    () => getProductById(apiRequestWithAuth, id),
    [apiRequestWithAuth, id],
  );

  useEffect(() => {
    let cancelled = false;

    fetchProduct()
      .then(({ data }) => {
        if (cancelled) return;

        setImageUrl(data.imageUrl || "");

        reset({
          name: data.name,
          sku: data.sku,
          brand: data.brand,
          model: data.model || "",
          category: data.category,
          costPrice: data.costPrice,
          sellingPrice: data.sellingPrice,
          stock: data.stock,
          lowStockThreshold: data.lowStockThreshold,
          description: data.description || "",
          isActive: data.isActive,
        });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Không thể tải thông tin sản phẩm.",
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
  }, [fetchProduct, reset]);

  // Gửi thông tin cập nhật lên backend
  const onSubmit = async (values: ProductFormValues) => {
    setSubmitError("");

    try {
      await updateProduct(apiRequestWithAuth, id, {
        ...values,
        sku: values.sku.trim().toUpperCase(),
      });

      router.push("/products");
      router.refresh();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật sản phẩm.",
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
            aria-label="Quay lại danh sách"
          >
            <ArrowLeft size={19} />
          </Link>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Chỉnh sửa sản phẩm
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Cập nhật thông tin sản phẩm trong cửa hàng.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
            <Loader2
              size={25}
              className="mx-auto mb-3 animate-spin"
            />
            Đang tải thông tin sản phẩm...
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {loadError}
            <Link href="/products" className="ml-2 underline">
              Quay lại danh sách
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <ProductImageUpload
              productId={id}
              imageUrl={imageUrl}
              onUploaded={setImageUrl}
            />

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
                    Mã SKU *
                  </label>
                  <input
                    {...register("sku")}
                    className={fieldClass}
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
                    className={fieldClass}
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
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Loại sản phẩm
                  </label>
                  <select
                    {...register("category")}
                    className={fieldClass}
                  >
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
                    Giá nhập (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    {...register("costPrice", {
                      valueAsNumber: true,
                    })}
                    className={fieldClass}
                  />
                  {errors.costPrice && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.costPrice.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Giá bán (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    {...register("sellingPrice", {
                      valueAsNumber: true,
                    })}
                    className={fieldClass}
                  />
                  {errors.sellingPrice && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.sellingPrice.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Tồn kho
                  </label>
                  <input
                    type="number"
                    min="0"
                    {...register("stock", {
                      valueAsNumber: true,
                    })}
                    className={fieldClass}
                  />
                  {errors.stock && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.stock.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Ngưỡng cảnh báo
                  </label>
                  <input
                    type="number"
                    min="0"
                    {...register("lowStockThreshold", {
                      valueAsNumber: true,
                    })}
                    className={fieldClass}
                  />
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
                className={`${fieldClass} resize-y`}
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
                {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}

// Suspense giúp Next.js xử lý useParams khi prerender
export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">
            Đang tải trang chỉnh sửa sản phẩm...
          </p>
        </div>
      }
    >
      <EditProductForm />
    </Suspense>
  );
}
