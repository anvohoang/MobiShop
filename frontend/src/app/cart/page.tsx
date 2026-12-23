"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import StoreHeader from "@/components/storefront/store-header";
import { useCart } from "@/contexts/cart-context";
import { apiRequest } from "@/lib/api";
import type { StoreOrderResult } from "@/types/store";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100, "Họ tên quá dài"),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{9,15}$/, "Số điện thoại không hợp lệ"),
  email: z.string().trim().email("Email không hợp lệ").or(z.literal("")),
  shippingAddress: z.string().trim().min(8, "Địa chỉ cần ít nhất 8 ký tự").max(255, "Địa chỉ quá dài"),
  note: z.string().max(500, "Ghi chú không được vượt quá 500 ký tự"),
});
type CheckoutForm = z.infer<typeof checkoutSchema>;

const money = (value: number) => new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
}).format(value);

export default function CartPage() {
  const { items, totalAmount, ready, setQuantity, removeItem, clearCart } = useCart();
  const [order, setOrder] = useState<StoreOrderResult | null>(null);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: "", phone: "", email: "", shippingAddress: "", note: "" },
  });

  const onSubmit = async (values: CheckoutForm) => {
    setServerError("");
    try {
      const result = await apiRequest<{ success: boolean; message: string; data: StoreOrderResult }>("/store/orders", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          items: items.map((item) => ({ productId: item.product._id, quantity: item.quantity })),
        }),
      });
      setOrder(result.data);
      clearCart();
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Không thể đặt hàng. Vui lòng thử lại.");
    }
  };

  const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";
  const fieldError = "mt-1 text-xs text-red-600";

  return (
    <div className="min-h-screen bg-slate-50">
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {order ? (
          <section className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto text-emerald-500" size={60} />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-950">Đặt hàng thành công!</h1>
            <p className="mt-2 text-slate-600">MobiShop đã tiếp nhận đơn hàng của bạn. Nhân viên sẽ liên hệ để xác nhận.</p>
            <div className="mt-6 rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-500">Mã đơn hàng</p><p className="mt-1 text-xl font-extrabold text-blue-700">{order.orderNumber}</p><p className="mt-2 font-bold text-slate-900">{money(order.totalAmount)}</p></div>
            <Link href="/store/products" className="mt-7 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">Tiếp tục mua sắm</Link>
          </section>
        ) : (
          <>
            <div><Link href="/store/products" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"><ArrowLeft size={16} /> Tiếp tục mua sắm</Link><h1 className="mt-4 text-3xl font-extrabold text-slate-950">Giỏ hàng</h1><p className="mt-2 text-sm text-slate-500">Kiểm tra sản phẩm và điền thông tin nhận hàng.</p></div>
            {!ready ? <div className="mt-8 rounded-2xl bg-white p-8 text-center text-slate-500">Đang tải giỏ hàng...</div> : items.length === 0 ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center"><ShoppingBag className="mx-auto text-slate-300" size={44} /><h2 className="mt-4 text-lg font-bold text-slate-800">Giỏ hàng đang trống</h2><p className="mt-2 text-sm text-slate-500">Hãy chọn sản phẩm bạn muốn mua.</p><Link href="/store/products" className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">Khám phá sản phẩm</Link></div> : (
              <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_420px]">
                <section className="space-y-4">
                  {items.map((item) => <article key={item.product._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-300"><ShoppingBag size={32} /></div>
                    <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase text-blue-700">{item.product.brand}</p><h2 className="mt-1 font-bold text-slate-900">{item.product.name}</h2><p className="mt-2 font-bold text-red-600">{money(item.product.sellingPrice)}</p></div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end"><div className="flex items-center rounded-xl border border-slate-200"><button type="button" aria-label="Giảm số lượng" onClick={() => setQuantity(item.product._id, item.quantity - 1)} className="p-2.5 text-slate-600 hover:text-blue-700"><Minus size={15} /></button><span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span><button type="button" aria-label="Tăng số lượng" onClick={() => setQuantity(item.product._id, item.quantity + 1)} className="p-2.5 text-slate-600 hover:text-blue-700"><Plus size={15} /></button></div><button type="button" aria-label="Xóa sản phẩm" onClick={() => removeItem(item.product._id)} className="rounded-lg p-2.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={18} /></button></div>
                  </article>)}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-lg font-extrabold text-slate-950">Thông tin nhận hàng</h2>
                  {serverError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
                  <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
                    <label className="block text-sm font-semibold text-slate-700">Họ và tên<input {...register("customerName")} className={inputClass} placeholder="Nguyễn Văn A" />{errors.customerName && <p className={fieldError}>{errors.customerName.message}</p>}</label>
                    <label className="block text-sm font-semibold text-slate-700">Số điện thoại<input {...register("phone")} className={inputClass} placeholder="09xxxxxxxx" />{errors.phone && <p className={fieldError}>{errors.phone.message}</p>}</label>
                    <label className="block text-sm font-semibold text-slate-700">Email (không bắt buộc)<input {...register("email")} className={inputClass} placeholder="email@example.com" />{errors.email && <p className={fieldError}>{errors.email.message}</p>}</label>
                    <label className="block text-sm font-semibold text-slate-700">Địa chỉ nhận hàng<textarea {...register("shippingAddress")} rows={2} className={inputClass} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" />{errors.shippingAddress && <p className={fieldError}>{errors.shippingAddress.message}</p>}</label>
                    <label className="block text-sm font-semibold text-slate-700">Ghi chú<input {...register("note")} className={inputClass} placeholder="Ghi chú giao hàng (nếu có)" />{errors.note && <p className={fieldError}>{errors.note.message}</p>}</label>
                    <div className="border-t border-slate-100 pt-4"><div className="flex justify-between text-sm text-slate-600"><span>Tạm tính</span><span>{money(totalAmount)}</span></div><div className="mt-2 flex justify-between text-sm text-slate-600"><span>Phí giao hàng</span><span className="font-semibold text-emerald-600">Miễn phí</span></div><div className="mt-4 flex justify-between text-lg font-extrabold text-slate-950"><span>Tổng cộng</span><span>{money(totalAmount)}</span></div></div>
                    <p className="rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-800">Thanh toán khi nhận hàng (COD). Giá và số lượng sẽ được máy chủ xác nhận lại khi đặt đơn.</p>
                    <button type="submit" disabled={isSubmitting || items.length === 0} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Đang gửi đơn hàng..." : "Xác nhận đặt hàng"}</button>
                  </form>
                </section>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
