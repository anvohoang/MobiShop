
import Link from "next/link";
import AppShell from "@/components/layout/app-shell";
import {
  Package,
  ShoppingCart,
  Users,
  CircleDollarSign,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
} from "lucide-react";

const stats = [
  {
    title: "Tổng sản phẩm",
    value: "248",
    change: "+12.5%",
    note: "so với tháng trước",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
    up: true,
  },
  {
    title: "Đơn hàng",
    value: "1,248",
    change: "+8.2%",
    note: "so với tháng trước",
    icon: ShoppingCart,
    color: "bg-violet-50 text-violet-600",
    up: true,
  },
  {
    title: "Khách hàng",
    value: "856",
    change: "+5.4%",
    note: "so với tháng trước",
    icon: Users,
    color: "bg-emerald-50 text-emerald-600",
    up: true,
  },
  {
    title: "Doanh thu",
    value: "125.5M",
    change: "-2.1%",
    note: "so với tháng trước",
    icon: CircleDollarSign,
    color: "bg-orange-50 text-orange-600",
    up: false,
  },
];

const revenue = [
  { day: "T2", value: 38 },
  { day: "T3", value: 55 },
  { day: "T4", value: 45 },
  { day: "T5", value: 78 },
  { day: "T6", value: 62 },
  { day: "T7", value: 95 },
  { day: "CN", value: 70 },
];

const recentOrders = [
  {
    id: "#MS001",
    customer: "Nguyễn Văn An",
    product: "iPhone 16 Pro",
    amount: "29.990.000đ",
    status: "Hoàn thành",
  },
  {
    id: "#MS002",
    customer: "Trần Minh Tú",
    product: "Samsung S25 Ultra",
    amount: "27.490.000đ",
    status: "Đang xử lý",
  },
  {
    id: "#MS003",
    customer: "Lê Hoàng Nam",
    product: "OPPO Find X8",
    amount: "19.990.000đ",
    status: "Hoàn thành",
  },
  {
    id: "#MS004",
    customer: "Phạm Thu Hà",
    product: "Xiaomi 15",
    amount: "18.490.000đ",
    status: "Đã hủy",
  },
];

export default function Home() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Tổng quan
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi hoạt động kinh doanh của cửa hàng.
            </p>
          </div>

          <Link
            href="/sales"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            + Tạo đơn hàng
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            const TrendIcon = item.up ? ArrowUpRight : ArrowDownRight;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={23} />
                  </div>
                  <button
                    type="button"
                    aria-label={`Tùy chọn ${item.title}`}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <MoreHorizontal size={22} />
                  </button>
                </div>

                <p className="mt-5 text-sm text-slate-500">
                  {item.title}
                </p>

                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                  {item.value}
                </h3>

                <div className="mt-3 flex items-center gap-1 text-xs">
                  <span
                    className={`flex items-center font-semibold ${
                      item.up ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    <TrendIcon size={15} />
                    {item.change}
                  </span>
                  <span className="text-slate-400">{item.note}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  Doanh thu trong tuần
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Biểu đồ doanh thu minh họa
                </p>
              </div>
              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                7 ngày
              </span>
            </div>

            <div className="mt-8 flex h-56 items-end justify-between gap-3">
              {revenue.map((item) => (
                <div
                  key={item.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                >
                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      className="w-full max-w-12 rounded-t-lg bg-blue-500 transition hover:bg-blue-700"
                      style={{ height: `${item.value}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">
              Tình trạng kho
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi hàng hóa
            </p>

            <div className="mt-7 space-y-6">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">Còn hàng</span>
                  <span className="font-semibold text-slate-900">186</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[75%] rounded-full bg-emerald-500" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">Sắp hết hàng</span>
                  <span className="font-semibold text-slate-900">42</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[35%] rounded-full bg-orange-400" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">Hết hàng</span>
                  <span className="font-semibold text-slate-900">20</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[15%] rounded-full bg-red-500" />
                </div>
              </div>
            </div>

            <Link
              href="/products"
              className="mt-8 block rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Quản lý sản phẩm
            </Link>
          </section>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">
                Đơn hàng gần đây
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Danh sách đơn hàng minh họa
              </p>
            </div>
            <Link
              href="/sales"
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Mã đơn</th>
                  <th className="px-5 py-4 font-semibold">Khách hàng</th>
                  <th className="px-5 py-4 font-semibold">Sản phẩm</th>
                  <th className="px-5 py-4 font-semibold">Tổng tiền</th>
                  <th className="px-5 py-4 font-semibold">Trạng thái</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-blue-600">
                      {order.id}
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {order.customer}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {order.product}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {order.amount}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          order.status === "Hoàn thành"
                            ? "bg-emerald-50 text-emerald-700"
                            : order.status === "Đang xử lý"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-red-50 text-red-600"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-center text-xs text-slate-400">
          Các số liệu trên là dữ liệu minh họa, chưa kết nối với cơ sở dữ liệu.
        </p>
      </div>
    </AppShell>
  );
}
