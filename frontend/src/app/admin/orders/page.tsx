"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardList, RefreshCw } from "lucide-react";
import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";

type OrderStatus = "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
type StoreOrder = {
  _id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  shippingAddress: string;
  note?: string;
  items: { productName: string; sku: string; quantity: number; unitPrice: number; lineTotal: number }[];
  totalAmount: number;
  paymentStatus: "unpaid" | "paid" | "refunded";
  status: OrderStatus;
  createdAt: string;
};

const statusLabel: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
};
const formatMoney = (amount: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(amount);
const formatDate = (value: string) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));

function nextStatuses(status: OrderStatus): OrderStatus[] {
  if (status === "pending") return ["confirmed", "cancelled"];
  if (status === "confirmed") return ["shipping", "cancelled"];
  if (status === "shipping") return ["completed", "cancelled"];
  return [];
}

export default function AdminOrdersPage() {
  const { apiRequestWithAuth } = useAuth();
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadOrders = useCallback(async () => {
    setError("");
    try {
      const response = await apiRequestWithAuth<{ success: boolean; data: StoreOrder[] }>("/store/orders");
      setOrders(response.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tải đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, [apiRequestWithAuth]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const updateStatus = async (order: StoreOrder, status: OrderStatus) => {
    if (status === "cancelled" && !window.confirm("Hủy đơn này và hoàn số lượng sản phẩm vào kho?")) return;
    setUpdatingId(order._id);
    setError("");
    try {
      await apiRequestWithAuth(`/store/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadOrders();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật trạng thái đơn.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-2xl font-bold text-slate-900">Đơn đặt hàng online</h1><p className="mt-1 text-sm text-slate-500">Theo dõi đơn khách đặt từ cửa hàng trực tuyến và cập nhật tiến độ giao hàng.</p></div>
          <button type="button" onClick={() => { setLoading(true); void loadOrders(); }} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /> Làm mới</button>
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Tổng đơn hàng</p><p className="mt-2 text-2xl font-bold text-slate-900">{orders.length}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Chờ xác nhận</p><p className="mt-2 text-2xl font-bold text-amber-600">{orders.filter((item) => item.status === "pending").length}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Đã hoàn tất</p><p className="mt-2 text-2xl font-bold text-emerald-600">{orders.filter((item) => item.status === "completed").length}</p></div>
        </div>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5"><h2 className="font-bold text-slate-900">Danh sách đơn hàng</h2><p className="mt-1 text-xs text-slate-500">Tối đa 100 đơn mới nhất.</p></div>
          {loading ? <p className="p-12 text-center text-sm text-slate-500">Đang tải đơn hàng...</p> : orders.length === 0 ? <div className="p-12 text-center"><ClipboardList className="mx-auto text-slate-300" size={38} /><p className="mt-3 font-semibold text-slate-700">Chưa có đơn hàng online</p></div> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-4">Mã đơn / Ngày</th><th className="px-5 py-4">Khách hàng</th><th className="px-5 py-4">Sản phẩm</th><th className="px-5 py-4">Tổng tiền</th><th className="px-5 py-4">Trạng thái</th><th className="px-5 py-4">Cập nhật</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order._id} className="align-top hover:bg-slate-50">
                      <td className="px-5 py-4"><p className="font-bold text-blue-700">{order.orderNumber}</p><p className="mt-1 text-xs text-slate-500">{formatDate(order.createdAt)}</p></td>
                      <td className="max-w-56 px-5 py-4"><p className="font-semibold text-slate-800">{order.customerName}</p><p className="mt-1 text-xs text-slate-500">{order.phone}</p>{order.email && <p className="text-xs text-slate-500">{order.email}</p>}<p className="mt-2 text-xs leading-5 text-slate-500">{order.shippingAddress}</p></td>
                      <td className="max-w-64 px-5 py-4"><ul className="space-y-1 text-xs text-slate-600">{order.items.map((item) => <li key={item.sku}>{item.productName} × {item.quantity}</li>)}</ul></td>
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-slate-900">{formatMoney(order.totalAmount)}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${order.status === "completed" ? "bg-emerald-50 text-emerald-700" : order.status === "cancelled" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{statusLabel[order.status]}</span></td>
                      <td className="px-5 py-4">{nextStatuses(order.status).length ? <select disabled={updatingId === order._id} defaultValue="" onChange={(event) => { if (event.target.value) void updateStatus(order, event.target.value as OrderStatus); }} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs disabled:opacity-50"><option value="" disabled>Chọn trạng thái</option>{nextStatuses(order.status).map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}</select> : <span className="text-xs text-slate-400">Đã kết thúc</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
