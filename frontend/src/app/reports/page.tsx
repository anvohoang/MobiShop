
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileSpreadsheet,
  RefreshCw,
  ReceiptText,
  TrendingUp,
  Package,
  Wallet,
  AlertCircle,
} from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api";
import { getSales, downloadSalesExcel } from "@/lib/sale-api";
import type { PaymentMethod, Sale } from "@/types/sale";

type Period = "7" | "30" | "all";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);

const paymentLabels: Record<PaymentMethod, string> = {
  cash: "Tiền mặt",
  bank_transfer: "Chuyển khoản",
  card: "Thẻ",
  e_wallet: "Ví điện tử",
};

export default function ReportsPage() {
  const {
    apiRequestWithAuth,
    accessToken,
    refreshSession,
    user,
  } = useAuth();

  const [sales, setSales] = useState<Sale[]>([]);
  const [period, setPeriod] = useState<Period>("30");
  const [periodStart, setPeriodStart] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");

  // Tải dữ liệu hóa đơn từ Backend
  const loadSales = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getSales(apiRequestWithAuth);
      setSales(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải dữ liệu báo cáo.",
      );
    } finally {
      setLoading(false);
    }
  }, [apiRequestWithAuth]);

  // Tải dữ liệu khi mở trang
  useEffect(() => {
    let active = true;

    getSales(apiRequestWithAuth)
      .then((response) => {
        if (active) {
          setSales(response.data);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải dữ liệu báo cáo.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [apiRequestWithAuth]);

  // Tính ngày bắt đầu sau khi component được hiển thị
  // Tránh sử dụng thời gian hiện tại trong quá trình prerender
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (period === "all") {
        setPeriodStart(null);
        return;
      }

      const start = new Date();

      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - Number(period) + 1);

      setPeriodStart(start.getTime());
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [period]);

  // Lọc hóa đơn theo khoảng thời gian
  const filteredSales = useMemo(() => {
    if (period === "all") {
      return sales;
    }

    if (periodStart === null) {
      return [];
    }

    return sales.filter((sale) => {
      const date = new Date(sale.createdAt);

      return (
        !Number.isNaN(date.getTime()) &&
        date.getTime() >= periodStart
      );
    });
  }, [sales, period, periodStart]);

  // Hóa đơn hoàn thành
  const completedSales = useMemo(
    () => filteredSales.filter((sale) => sale.status === "completed"),
    [filteredSales],
  );

  // Hóa đơn đã hủy
  const cancelledSales = useMemo(
    () => filteredSales.filter((sale) => sale.status === "cancelled"),
    [filteredSales],
  );

  // Tổng doanh thu
  const revenue = useMemo(
    () =>
      completedSales.reduce(
        (sum, sale) => sum + sale.totalAmount,
        0,
      ),
    [completedSales],
  );

  // Tổng số lượng sản phẩm đã bán
  const quantitySold = useMemo(
    () =>
      completedSales.reduce(
        (sum, sale) =>
          sum +
          sale.items.reduce(
            (itemSum, item) => itemSum + item.quantity,
            0,
          ),
        0,
      ),
    [completedSales],
  );

  // Thống kê 5 sản phẩm bán chạy nhất
  const productStats = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        sku: string;
        quantity: number;
        revenue: number;
      }
    >();

    completedSales.forEach((sale) => {
      sale.items.forEach((item) => {
        const key = item.sku || item.productName;

        const current = map.get(key) || {
          name: item.productName,
          sku: item.sku,
          quantity: 0,
          revenue: 0,
        };

        current.quantity += item.quantity;
        current.revenue += item.lineTotal;

        map.set(key, current);
      });
    });

    return [...map.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [completedSales]);

  // Thống kê phương thức thanh toán
  const paymentStats = useMemo(() => {
    const counts: Record<PaymentMethod, number> = {
      cash: 0,
      bank_transfer: 0,
      card: 0,
      e_wallet: 0,
    };

    completedSales.forEach((sale) => {
      counts[sale.paymentMethod] += 1;
    });

    return (
      Object.keys(counts) as PaymentMethod[]
    ).map((method) => ({
      method,
      count: counts[method],
    }));
  }, [completedSales]);

  // Xuất báo cáo Excel dành cho Admin
  const handleExport = async () => {
    setExportError("");
    setExporting(true);

    try {
      let token = accessToken || await refreshSession();

      if (!token) {
        throw new Error(
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        );
      }

      let file: Awaited<ReturnType<typeof downloadSalesExcel>>;

      try {
        file = await downloadSalesExcel(token);
      } catch (err) {
        if (!(err instanceof ApiError) || err.status !== 401) {
          throw err;
        }

        const newToken = await refreshSession();

        if (!newToken) {
          throw new Error(
            "Không thể làm mới phiên đăng nhập.",
          );
        }

        token = newToken;
        file = await downloadSalesExcel(token);
      }

      const url = window.URL.createObjectURL(file.blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = file.filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : "Không thể xuất file Excel.",
      );
    } finally {
      setExporting(false);
    }
  };

  // Các thẻ thống kê
  const cards = [
    {
      label: "Doanh thu",
      value: formatCurrency(revenue),
      detail: "Từ hóa đơn hoàn thành",
      icon: Wallet,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Tổng hóa đơn",
      value: filteredSales.length.toLocaleString("vi-VN"),
      detail: "Trong khoảng thời gian chọn",
      icon: ReceiptText,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Hóa đơn hoàn thành",
      value: completedSales.length.toLocaleString("vi-VN"),
      detail: "Được tính vào doanh thu",
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Sản phẩm đã bán",
      value: quantitySold.toLocaleString("vi-VN"),
      detail: `${cancelledSales.length} hóa đơn đã hủy`,
      icon: Package,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const maxQuantity = Math.max(
    1,
    ...productStats.map((item) => item.quantity),
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Tiêu đề */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Báo cáo bán hàng
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Theo dõi doanh thu và kết quả kinh doanh của MobiShop.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as Period)
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option value="7">7 ngày gần đây</option>
              <option value="30">30 ngày gần đây</option>
              <option value="all">Tất cả dữ liệu đã tải</option>
            </select>

            <button
              type="button"
              onClick={() => void loadSales()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Làm mới
            </button>

            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={exporting || user?.role !== "admin"}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FileSpreadsheet size={17} />
              {exporting ? "Đang xuất..." : "Xuất Excel"}
            </button>
          </div>
        </div>

        {/* Thông báo quyền truy cập */}
        {user?.role !== "admin" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Tài khoản Nhân viên có thể xem báo cáo nhưng chỉ Admin được xuất Excel.
          </div>
        )}

        {/* Lỗi tải dữ liệu */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Lỗi xuất Excel */}
        {exportError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {exportError}
          </div>
        )}

        {/* Các thẻ thống kê */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <p className="mt-5 text-sm text-slate-500">
                  {card.label}
                </p>

                <p className="mt-1 break-words text-2xl font-bold text-slate-900">
                  {loading ? "..." : card.value}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {card.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Top sản phẩm bán chạy */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-900">
            Top 5 sản phẩm bán chạy
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Xếp hạng theo số lượng đã bán trong các hóa đơn hoàn thành.
          </p>

          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Đang tải dữ liệu...
            </p>
          ) : productStats.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Chưa có dữ liệu sản phẩm bán ra trong khoảng thời gian này.
            </p>
          ) : (
            <div className="mt-5 space-y-5">
              {productStats.map((item) => (
                <div key={item.sku || item.name}>
                  <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold text-slate-800">
                        {item.name}
                      </p>

                      <p className="text-xs text-slate-400">
                        {item.sku}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-slate-800">
                        {item.quantity} sản phẩm
                      </p>

                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.revenue)}
                      </p>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{
                        width: `${(item.quantity / maxQuantity) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Phương thức thanh toán */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-900">
            Phương thức thanh toán
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Số hóa đơn hoàn thành theo từng phương thức.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {paymentStats.map(({ method, count }) => (
              <div
                key={method}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-4"
              >
                <span className="text-sm text-slate-600">
                  {paymentLabels[method]}
                </span>

                <span className="font-bold text-slate-900">
                  {loading ? "..." : count}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Ghi chú */}
        <p className="text-center text-xs text-slate-400">
          Báo cáo được tính từ tối đa 100 hóa đơn mới nhất do API cung cấp.
          Doanh thu không bao gồm hóa đơn đã hủy.
        </p>
      </div>
    </AppShell>
  );
}
