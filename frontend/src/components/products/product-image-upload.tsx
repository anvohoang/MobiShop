"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

type UploadResponse = {
  success: boolean;
  message: string;
  data: {
    image: {
      url: string;
      publicId: string;
      format: string;
      bytes: number;
    };
  };
};

export default function ProductImageUpload({
  productId,
  imageUrl,
  onUploaded,
}: {
  productId: string;
  imageUrl?: string;
  onUploaded?: (url: string) => void;
}) {
  const { apiRequestWithAuth, user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(imageUrl || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    setPreviewUrl(imageUrl || "");
  }, [imageUrl]);

  useEffect(() => {
    if (previewUrl.startsWith("blob:")) {
      return () => URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] || null;
    setError("");
    setSuccess("");

    if (!selected) {
      setFile(null);
      setPreviewUrl(imageUrl || "");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(selected.type)) {
      setFile(null);
      setPreviewUrl(imageUrl || "");
      setError("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
      event.target.value = "";
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setFile(null);
      setPreviewUrl(imageUrl || "");
      setError("Dung lượng ảnh tối đa là 5 MB.");
      event.target.value = "";
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!file || !isAdmin) return;

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await apiRequestWithAuth<UploadResponse>(
        `/uploads/products/${encodeURIComponent(productId)}/image`,
        {
          method: "POST",
          body: formData,
        },
      );

      const url = response.data.image.url;
      setFile(null);
      setPreviewUrl(url);
      onUploaded?.(url);
      setSuccess("Ảnh sản phẩm đã được tải lên thành công.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Không thể tải ảnh lên. Vui lòng thử lại.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-36 w-full max-w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {previewUrl ? (
            // The image URL is hosted by Cloudinary and is stored with the product.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Ảnh sản phẩm xem trước" className="h-full w-full object-contain" />
          ) : (
            <div className="text-center text-slate-400">
              <ImagePlus size={34} className="mx-auto" />
              <p className="mt-2 text-xs">Chưa có ảnh</p>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-slate-900">Hình ảnh sản phẩm</h2>
          <p className="mt-1 text-sm text-slate-500">
            Chọn ảnh rõ nét, nền gọn và đúng với sản phẩm. Ảnh sẽ được lưu trên Cloudinary để hiển thị trên website.
          </p>

          {isAdmin ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <ImagePlus size={17} />
                  Chọn ảnh
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                    disabled={uploading}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void handleUpload()}
                  disabled={!file || uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? <Loader2 size={17} className="animate-spin" /> : <UploadCloud size={17} />}
                  {uploading ? "Đang tải ảnh..." : "Tải ảnh lên"}
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-400">Định dạng JPG, PNG, WebP · Tối đa 5 MB.</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-amber-700">
              Chỉ tài khoản Admin mới được phép tải ảnh sản phẩm lên.
            </p>
          )}

          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
          {success && <p role="status" className="mt-3 text-sm text-emerald-700">{success}</p>}
          {file && <p className="mt-2 truncate text-xs text-slate-500">Đã chọn: {file.name}</p>}
        </div>
      </div>
    </section>
  );
}
