
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingCart,
  Users,
  CircleDollarSign,
  ArrowUpRight,
  RefreshCw,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";

import { getProducts } from "@/lib/product-api";
import { getCustomers } from "@/lib/customer-api";
import { getSales } from "@/lib/sale-api";

import type { Sale } from "@/types/sale";

type ProductData =
  Awaited<ReturnType<typeof getProducts>>["data"][number];

type CustomerData =
  Awaited<ReturnType<typeof getCustomers>>["data"][number];

type WeeklyRevenue = {
  days: {
    key: string;
    day: string;
    amount: number;
  }[];
  maxAmount: number;
  total: number;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Không xác định";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
};

const getCustomerName = (sale: Sale) => {
  if (sale.customer && typeof sale.customer === "object") {
    return sale.customer.name;
  }

  return sale.customer ? "Khách hàng" : "Khách lẻ";
};

const getProductName = (sale: Sale) => {
  if (!sale.items || sale.items.length === 0) {
    return "Không có sản phẩm";
  }

  const firstProduct = sale.items[0].productName;
  const remaining = sale.items.length - 1;

  return remaining > 0
    ? `${firstProduct} và ${remaining} sản phẩm khác`
    : firstProduct;
};

// Chuyển ngày thành chuỗi YYYY-MM-DD
const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Home() {
  const { apiRequestWithAuth } = useAuth();

  const [products, setProducts] = useState<ProductData[]>([]);
  const [customers, setCustomers] = useState<CustomerData[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Dữ liệu biểu đồ được tính sau khi component hiển thị
  const [weeklyRevenue, setWeeklyRevenue] = useState<WeeklyRevenue>({
    days: [],
    maxAmount: 1,
    total: 0,
  });

  // Lấy dữ liệu từ backend
  const fetchDashboardData = useCallback(async () => {
    const [
      productResponse,
      customerResponse,
      saleResponse,
    ] = await Promise.all([
      getProducts(apiRequestWithAuth),
      getCustomers(apiRequestWithAuth),
      getSales(apiRequestWithAuth),
    ]);

    return {
      products: productResponse.data,
      customers: customerResponse.data,
      sales: saleResponse.data,
    };
  }, [apiRequestWithAuth]);

  // Tải dữ liệu khi mở Dashboard
  useEffect(() => {
    let cancelled = false;

    fetchDashboardData()
      .then((data) => {
        if (cancelled) return;

        setProducts(data.products);
        setCustomers(data.customers);
        setSales(data.sales);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Không thể tải dữ liệu Dashboard.",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchDashboardData]);

  // Các hóa đơn đã hoàn thành
  const completedSales = useMemo(
    () => sales.filter((sale) => sale.status === "completed"),
    [sales],
  );

  // Tính doanh thu bảy ngày gần nhất
  // Thực hiện trong useEffect để tránh lỗi prerender của Next.js
  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);

        date.setDate(today.getDate() - 6 + index);

        return {
          key: getDateKey(date),
          day: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][
            date.getDay()
          ],
          amount: 0,
        };
      });

      const revenueMap = new Map(
        days.map((day) => [day.key, day]),
      );

      completedSales.forEach((sale) => {
        const saleDate = new Date(sale.createdAt);

        if (Number.isNaN(saleDate.getTime())) {
          return;
        }

        const key = getDateKey(saleDate);
        const day = revenueMap.get(key);

        if (day) {
          day.amount += sale.totalAmount;
        }
      });

      const maxAmount = Math.max(
        ...days.map((day) => day.amount),
        1,
      );

      const total = days.reduce(
        (sum, day) => sum + day.amount,
        0,
      );

      if (!cancelled) {
        setWeeklyRevenue({
          days,
          maxAmount,
          total,
        });
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [completedSales]);

  // Làm mới dữ liệu
  const handleRefresh = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchDashboardData();

      setProducts(data.products);
      setCustomers(data.customers);
      setSales(data.sales);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Không thể tải lại dữ liệu.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Tình trạng tồn kho
  const stockStats = useMemo(() => {
    const inStock = products.filter(
      (product) => product.stock > 5,
    ).length;

    const lowStock = products.filter(
      (product) =>
        product.stock > 0 && product.stock <= 5,
    ).length;

    const outOfStock = products.filter(
      (product) => product.stock <= 0,
    ).length;

    const total = products.length || 1;

    return {
      inStock,
      lowStock,
      outOfStock,
      inStockPercent: (inStock / total) * 100,
      lowStockPercent: (lowStock / total) * 100,
      outOfStockPercent: (outOfStock / total) * 100,
    };
  }, [products]);

  // Tổng doanh thu từ các hóa đơn hoàn thành đã tải
  const totalRevenue = useMemo(
    () =>
      completedSales.reduce(
        (total, sale) => total + sale.totalAmount,
        0,
      ),
    [completedSales],
  );

  // Danh sách năm hóa đơn gần nhất
  const recentSales = useMemo(
    () =>
      [...sales]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [sales],
  );

  const activeProducts = products.filter(
    (product) => product.isActive,
  ).length;

  const activeCustomers = customers.filter(
    (customer) => customer.isActive,
  ).length;

  // Các thẻ thống kê
  const stats = [
    {
      title: "Tổng sản phẩm",
      value: products.length.toLocaleString("vi-VN"),
      description: `${activeProducts} sản phẩm đang kinh doanh`,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Đơn hàng",
      value: sales.length.toLocaleString("vi-VN"),
      description: `${completedSales.length} hóa đơn hoàn thành`,
      icon: ShoppingCart,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Khách hàng",
      value: customers.length.toLocaleString("vi-VN"),
      description: `${activeCustomers} khách hàng đang hoạt động`,
      icon: Users,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Doanh thu",
      value: formatCurrency(totalRevenue),
      description: "Từ hóa đơn hoàn thành đã tải",
      icon: CircleDollarSign,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">

        {/* Tiêu đề */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Tổng quan
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Theo dõi hoạt động kinh doanh của cửa hàng MobiShop.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Làm mới dữ liệu
            </button>

            <Link
              href="/sales"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <ShoppingCart size={17} />
              Tạo đơn hàng
            </Link>
          </div>
        </div>

        {/* Lỗi tải dữ liệu */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
          >
            <span>{errorMessage}</span>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="font-semibold underline"
            >
              Thử tải lại
            </button>
          </div>
        )}

        {/* Các thẻ thống kê */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={23} />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-slate-300"
                  />
                </div>

                <p className="mt-5 text-sm text-slate-500">
                  {item.title}
                </p>

                <h3 className="mt-1 break-words text-2xl font-bold text-slate-900">
                  {loading ? "..." : item.value}
                </h3>

                <p className="mt-3 text-xs text-slate-400">
                  {loading ? "Đang tải dữ liệu..." : item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Biểu đồ doanh thu và tình trạng kho */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Doanh thu bảy ngày */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-slate-900">
                  Doanh thu trong tuần
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Thống kê từ các hóa đơn hoàn thành.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                <CalendarDays size={15} />
                7 ngày gần nhất
              </span>
            </div>

            <div className="mt-5">
              <p className="text-xs text-slate-500">
                Tổng doanh thu trong tuần
              </p>

              <p className="mt-1 text-xl font-bold text-slate-900">
                {loading
                  ? "..."
                  : formatCurrency(weeklyRevenue.total)}
              </p>
            </div>

            <div className="mt-7 flex h-56 items-end justify-between gap-2 sm:gap-4">
              {weeklyRevenue.days.map((item) => {
                const percentage =
                  (item.amount / weeklyRevenue.maxAmount) * 100;

                const height =
                  item.amount > 0
                    ? Math.max(percentage, 5)
                    : 2;

                return (
                  <div
                    key={item.key}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                  >
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        title={`${item.day}: ${formatCurrency(item.amount)}`}
                        className="w-full max-w-12 rounded-t-lg bg-blue-500 transition hover:bg-blue-700"
                        style={{
                          height: `${height}%`,
                          opacity: item.amount > 0 ? 1 : 0.35,
                        }}
                      />
                    </div>

                    <span className="text-xs text-slate-500">
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>

            {!loading && weeklyRevenue.days.length === 0 && (
              <p className="mt-4 text-center text-xs text-slate-400">
                Đang cập nhật biểu đồ doanh thu...
              </p>
            )}
          </section>

          {/* Tình trạng kho */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">
              Tình trạng kho
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Theo dõi số lượng sản phẩm tồn kho.
            </p>

            <div className="mt-7 space-y-6">

              {/* Còn hàng */}
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">
                    Còn hàng
                  </span>

                  <span className="font-semibold text-slate-900">
                    {loading ? "..." : stockStats.inStock}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${stockStats.inStockPercent}%`,
                    }}
                  />
                </div>
              </div>

              {/* Sắp hết hàng */}
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">
                    Sắp hết hàng
                  </span>

                  <span className="font-semibold text-slate-900">
                    {loading ? "..." : stockStats.lowStock}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-orange-400 transition-all"
                    style={{
                      width: `${stockStats.lowStockPercent}%`,
                    }}
                  />
                </div>
              </div>

              {/* Hết hàng */}
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">
                    Hết hàng
                  </span>

                  <span className="font-semibold text-slate-900">
                    {loading ? "..." : stockStats.outOfStock}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-red-500 transition-all"
                    style={{
                      width: `${stockStats.outOfStockPercent}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {!loading &&
              stockStats.lowStock + stockStats.outOfStock > 0 && (
                <div className="mt-6 flex items-start gap-2 rounded-xl bg-orange-50 p-3 text-xs leading-5 text-orange-700">
                  <AlertTriangle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    Có {stockStats.lowStock + stockStats.outOfStock} sản phẩm
                    cần kiểm tra tồn kho.
                  </span>
                </div>
              )}

            <Link
              href="/products"
              className="mt-8 block rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Quản lý sản phẩm
            </Link>
          </section>
        </div>

        {/* Đơn hàng gần đây */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">
                Đơn hàng gần đây
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Các hóa đơn mới nhất từ hệ thống.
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
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">
                    Mã đơn
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Khách hàng
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Sản phẩm
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Ngày bán
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Tổng tiền
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Trạng thái
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      Đang tải dữ liệu hóa đơn...
                    </td>
                  </tr>
                ) : recentSales.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center"
                    >
                      <ShoppingCart
                        size={34}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p className="font-medium text-slate-700">
                        Chưa có hóa đơn
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Các hóa đơn mới sẽ xuất hiện tại đây.
                      </p>
                    </td>
                  </tr>
                ) : (
                  recentSales.map((sale) => (
                    <tr
                      key={sale._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-blue-600">
                        {sale.invoiceNumber}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {getCustomerName(sale)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getProductName(sale)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(sale.createdAt)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatCurrency(sale.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            sale.status === "completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {sale.status === "completed"
                            ? "Hoàn thành"
                            : "Đã hủy"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Ghi chú */}
        <p className="text-center text-xs text-slate-400">
          Số liệu được tải từ API của hệ thống MobiShop.
          Doanh thu được tính trên danh sách hóa đơn đã nhận.
        </p>
      </div>
    </AppShell>
  );
}
