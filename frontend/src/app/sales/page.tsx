
"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  ShoppingCart,
  Receipt,
  X,
  Trash2,
  Loader2,
  Eye,
  Ban,
  CalendarDays,
  Download,
} from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api";

import { getProducts } from "@/lib/product-api";
import { getCustomers } from "@/lib/customer-api";

import {
  getSales,
  createSale,
  cancelSale,
  downloadSalesExcel,
} from "@/lib/sale-api";

import type { PaymentMethod, Sale } from "@/types/sale";

type ProductOption = {
  _id: string;
  name: string;
  sku: string;
  sellingPrice: number;
  stock: number;
  isActive: boolean;
};

type CustomerOption = {
  _id: string;
  name: string;
  phone: string;
  isActive: boolean;
};

type CartItem = {
  productId: string;
  quantity: number;
};

const paymentLabels: Record<PaymentMethod, string> = {
  cash: "Tiền mặt",
  bank_transfer: "Chuyển khoản",
  card: "Thẻ",
  e_wallet: "Ví điện tử",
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
  }).format(date);
};

function getCustomerName(sale: Sale) {
  if (sale.customer && typeof sale.customer === "object") {
    return sale.customer.name;
  }

  return "Khách lẻ";
}

function getStatusStyle(status: Sale["status"]) {
  return status === "completed"
    ? "bg-emerald-50 text-emerald-700"
    : "bg-red-50 text-red-600";
}

export default function SalesPage() {
  const {
    apiRequestWithAuth,
    user,
    accessToken,
    refreshSession,
  } = useAuth();

  const isAdmin = user?.role === "admin";

  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  // Trạng thái xuất Excel
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  // Trạng thái tạo hóa đơn
  const [createOpen, setCreateOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedQuantity, setSelectedQuantity] = useState("1");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash");
  const [discountInput, setDiscountInput] = useState("0");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Trạng thái chi tiết hóa đơn
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);

  // Trạng thái hủy hóa đơn
  const [cancelTarget, setCancelTarget] = useState<Sale | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [canceling, setCanceling] = useState(false);

  // Tải danh sách hóa đơn, sản phẩm và khách hàng
  const fetchAllData = useCallback(async () => {
    const [
      salesResponse,
      productsResponse,
      customersResponse,
    ] = await Promise.all([
      getSales(apiRequestWithAuth),
      getProducts(apiRequestWithAuth),
      getCustomers(apiRequestWithAuth),
    ]);

    return {
      sales: salesResponse.data,
      products: productsResponse.data.filter(
        (item) => item.isActive,
      ),
      customers: customersResponse.data.filter(
        (item) => item.isActive,
      ),
    };
  }, [apiRequestWithAuth]);

  // Tải dữ liệu khi mở trang
  useEffect(() => {
    let cancelled = false;

    fetchAllData()
      .then((data) => {
        if (cancelled) return;

        setSales(data.sales);
        setProducts(data.products);
        setCustomers(data.customers);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Không thể tải dữ liệu bán hàng.",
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
  }, [fetchAllData]);

  // Làm mới dữ liệu
  const reloadData = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await fetchAllData();

      setSales(data.sales);
      setProducts(data.products);
      setCustomers(data.customers);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Không thể tải lại dữ liệu.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Xuất báo cáo Excel - chỉ Admin
  const handleExportExcel = async () => {
    if (!isAdmin) return;

    setExporting(true);
    setExportError("");
    setNotice("");

    try {
      const token = accessToken || await refreshSession();

      if (!token) {
        throw new ApiError(
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          401,
          null,
        );
      }

      let file: {
        blob: Blob;
        filename: string;
      };

      try {
        file = await downloadSalesExcel(token);
      } catch (error) {
        if (
          !(error instanceof ApiError) ||
          error.status !== 401
        ) {
          throw error;
        }

        // Làm mới Access Token rồi thử xuất lại
        const newToken = await refreshSession();

        if (!newToken) {
          throw new ApiError(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
            401,
            error.payload,
          );
        }

        file = await downloadSalesExcel(newToken);
      }

      if (file.blob.size === 0) {
        throw new Error("File Excel tải về bị trống.");
      }

      // Tạo đường dẫn tải file
      const objectUrl = URL.createObjectURL(file.blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = file.filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);

      setNotice("Xuất báo cáo Excel thành công.");
    } catch (error) {
      setExportError(
        error instanceof Error
          ? error.message
          : "Không thể xuất báo cáo Excel.",
      );
    } finally {
      setExporting(false);
    }
  };

  // Tính tổng tiền hàng trong giỏ
  const subTotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const product = products.find(
        (entry) => entry._id === item.productId,
      );

      return total + (
        product
          ? product.sellingPrice * item.quantity
          : 0
      );
    }, 0);
  }, [cart, products]);

  const discountAmount =
    discountInput.trim() === ""
      ? 0
      : Number(discountInput);

  const discountValid =
    Number.isSafeInteger(discountAmount) &&
    discountAmount >= 0 &&
    discountAmount <= subTotal;

  const totalAmount =
    subTotal - (discountValid ? discountAmount : 0);

  // Thêm sản phẩm vào giỏ hàng
  const addToCart = () => {
    setFormError("");

    if (!selectedProductId) {
      setFormError("Vui lòng chọn sản phẩm.");
      return;
    }

    const product = products.find(
      (item) => item._id === selectedProductId,
    );

    if (!product) {
      setFormError("Không tìm thấy sản phẩm.");
      return;
    }

    const quantity = Number(selectedQuantity);

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setFormError("Số lượng phải là số nguyên lớn hơn 0.");
      return;
    }

    const existingItem = cart.find(
      (item) => item.productId === selectedProductId,
    );

    const nextQuantity =
      quantity + (existingItem?.quantity || 0);

    if (nextQuantity > product.stock) {
      setFormError(
        `Sản phẩm ${product.name} chỉ còn ${product.stock} sản phẩm.`,
      );
      return;
    }

    setCart((current) => {
      const exists = current.some(
        (item) => item.productId === selectedProductId,
      );

      if (exists) {
        return current.map((item) =>
          item.productId === selectedProductId
            ? { ...item, quantity: nextQuantity }
            : item,
        );
      }

      return [
        ...current,
        {
          productId: selectedProductId,
          quantity,
        },
      ];
    });

    setSelectedProductId("");
    setSelectedQuantity("1");
  };

  // Thay đổi số lượng sản phẩm trong giỏ
  const updateCartQuantity = (
    productId: string,
    quantity: number,
  ) => {
    const product = products.find(
      (item) => item._id === productId,
    );

    if (
      !product ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0 ||
      quantity > product.stock
    ) {
      setFormError(
        "Số lượng không hợp lệ hoặc vượt quá tồn kho.",
      );
      return;
    }

    setFormError("");

    setCart((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity }
          : item,
      ),
    );
  };

  // Xóa sản phẩm khỏi giỏ
  const removeCartItem = (productId: string) => {
    setCart((current) =>
      current.filter(
        (item) => item.productId !== productId,
      ),
    );
    setFormError("");
  };

  // Đặt lại form tạo hóa đơn
  const resetCreateForm = () => {
    setCart([]);
    setSelectedProductId("");
    setSelectedQuantity("1");
    setSelectedCustomerId("");
    setPaymentMethod("cash");
    setDiscountInput("0");
    setNotes("");
    setFormError("");
  };

  // Tạo hóa đơn
  const handleCreateSale = async () => {
    setFormError("");
    setNotice("");

    if (cart.length === 0) {
      setFormError("Vui lòng thêm ít nhất một sản phẩm.");
      return;
    }

    if (
      !discountValid ||
      !Number.isSafeInteger(discountAmount)
    ) {
      setFormError(
        "Giảm giá phải là số nguyên không âm và không vượt quá tạm tính.",
      );
      return;
    }

    for (const item of cart) {
      const product = products.find(
        (entry) => entry._id === item.productId,
      );

      if (
        !product ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > product.stock
      ) {
        setFormError(
          "Sản phẩm hoặc số lượng không hợp lệ. Hãy kiểm tra lại giỏ hàng.",
        );
        return;
      }
    }

    setSaving(true);

    try {
      const response = await createSale(
        apiRequestWithAuth,
        {
          customerId: selectedCustomerId || undefined,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          paymentMethod,
          discountAmount,
          notes: notes.trim(),
        },
      );

      setCreateOpen(false);
      resetCreateForm();

      setNotice(
        `Tạo hóa đơn ${response.data.invoiceNumber} thành công.`,
      );

      await reloadData();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Không thể tạo hóa đơn. Hãy kiểm tra tồn kho và thử lại.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Hủy hóa đơn - chỉ Admin
  const handleCancelSale = async () => {
    if (!cancelTarget || !isAdmin) return;

    const reason = cancelReason.trim();

    if (!reason) {
      setCancelError("Vui lòng nhập lý do hủy hóa đơn.");
      return;
    }

    if (reason.length > 500) {
      setCancelError(
        "Lý do hủy không được vượt quá 500 ký tự.",
      );
      return;
    }

    setCanceling(true);
    setCancelError("");

    try {
      const response = await cancelSale(
        apiRequestWithAuth,
        cancelTarget._id,
        {
          cancellationReason: reason,
        },
      );

      setSales((current) =>
        current.map((sale) =>
          sale._id === cancelTarget._id
            ? response.data
            : sale,
        ),
      );

      setCancelTarget(null);
      setCancelReason("");

      setNotice(
        `Đã hủy hóa đơn ${cancelTarget.invoiceNumber}.`,
      );

      // Cập nhật lại tồn kho sản phẩm
      const data = await fetchAllData();
      setProducts(data.products);
      setSales(data.sales);
    } catch (error) {
      setCancelError(
        error instanceof Error
          ? error.message
          : "Không thể hủy hóa đơn.",
      );
    } finally {
      setCanceling(false);
    }
  };

  // Tìm kiếm hóa đơn
  const filteredSales = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return sales.filter((sale) =>
      sale.invoiceNumber.toLowerCase().includes(keyword) ||
      getCustomerName(sale).toLowerCase().includes(keyword) ||
      sale.items.some(
        (item) =>
          item.productName.toLowerCase().includes(keyword) ||
          item.sku.toLowerCase().includes(keyword),
      ),
    );
  }, [sales, search]);

  const completedCount = sales.filter(
    (sale) => sale.status === "completed",
  ).length;

  const cancelledCount = sales.filter(
    (sale) => sale.status === "cancelled",
  ).length;

  const completedRevenue = sales
    .filter((sale) => sale.status === "completed")
    .reduce(
      (total, sale) => total + sale.totalAmount,
      0,
    );

  return (
    <AppShell>
      <div className="space-y-6">

        {/* Tiêu đề trang */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Bán hàng và hóa đơn
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Tạo hóa đơn, theo dõi giao dịch và quản lý đơn hàng.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              onClick={() => {
                resetCreateForm();
                setCreateOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Tạo hóa đơn
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleExportExcel()}
                disabled={exporting || loading}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
              >
                {exporting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Download size={18} />
                )}

                {exporting ? "Đang xuất..." : "Xuất Excel"}
              </button>
            )}

            <button
              type="button"
              onClick={() => void reloadData()}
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

        {/* Thông báo thành công */}
        {notice && (
          <div
            role="status"
            className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            {notice}

            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Đóng thông báo"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Lỗi tải dữ liệu */}
        {loadError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {loadError}

            <button
              type="button"
              onClick={() => void reloadData()}
              className="ml-2 font-semibold underline"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Lỗi xuất Excel */}
        {exportError && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {exportError}

            <button
              type="button"
              onClick={() => setExportError("")}
              aria-label="Đóng thông báo lỗi"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Thống kê */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Tổng hóa đơn
              </p>
              <Receipt size={22} className="text-blue-600" />
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {sales.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Hóa đơn đã tải
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Hóa đơn hoàn thành
              </p>
              <ShoppingCart size={22} className="text-emerald-600" />
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {completedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Hóa đơn đã hủy
              </p>
              <Ban size={22} className="text-red-600" />
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {cancelledCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Doanh thu hóa đơn hoàn thành
              </p>
              <Receipt size={22} className="text-violet-600" />
            </div>

            <p className="mt-3 text-xl font-bold text-slate-900">
              {formatCurrency(completedRevenue)}
            </p>
          </div>
        </div>

        {/* Danh sách hóa đơn */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={19} className="text-slate-400" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm mã hóa đơn, khách hàng hoặc sản phẩm..."
                className="w-full py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Mã hóa đơn</th>
                  <th className="px-5 py-4">Khách hàng</th>
                  <th className="px-5 py-4">Ngày bán</th>
                  <th className="px-5 py-4">Số lượng</th>
                  <th className="px-5 py-4">Tổng tiền</th>
                  <th className="px-5 py-4">Thanh toán</th>
                  <th className="px-5 py-4">Trạng thái</th>
                  <th className="px-5 py-4">Thao tác</th>
                </tr>
              </thead>

              {loading ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      Đang tải danh sách hóa đơn...
                    </td>
                  </tr>
                </tbody>
              ) : filteredSales.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center"
                    >
                      <Receipt
                        size={35}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p className="font-medium text-slate-700">
                        Chưa tìm thấy hóa đơn
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Tạo hóa đơn mới hoặc thay đổi từ khóa tìm kiếm.
                      </p>
                    </td>
                  </tr>
                </tbody>
              ) : (
                filteredSales.map((sale) => (
                  <Fragment key={sale._id}>
                    <tbody className="border-t border-slate-100">
                      <tr className="hover:bg-slate-50">

                        <td className="px-5 py-4 font-semibold text-blue-700">
                          {sale.invoiceNumber}
                        </td>

                        <td className="px-5 py-4 text-slate-700">
                          {getCustomerName(sale)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          <span className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-slate-400"
                            />
                            {formatDate(sale.createdAt)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {sale.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0,
                          )}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {formatCurrency(sale.totalAmount)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {paymentLabels[sale.paymentMethod]}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(sale.status)}`}
                          >
                            {sale.status === "completed"
                              ? "Hoàn thành"
                              : "Đã hủy"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSaleId(
                                  expandedSaleId === sale._id
                                    ? null
                                    : sale._id,
                                )
                              }
                              aria-label="Xem chi tiết hóa đơn"
                              className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Eye size={16} />
                            </button>

                            {isAdmin && sale.status === "completed" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelTarget(sale);
                                  setCancelReason("");
                                  setCancelError("");
                                }}
                                aria-label="Hủy hóa đơn"
                                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                              >
                                <Ban size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    </tbody>

                    {/* Chi tiết hóa đơn */}
                    {expandedSaleId === sale._id && (
                      <tbody className="bg-slate-50">
                        <tr>
                          <td colSpan={8} className="px-5 py-5">
                            <div className="space-y-4">

                              <div>
                                <p className="font-semibold text-slate-800">
                                  Chi tiết hóa đơn {sale.invoiceNumber}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  Khách hàng: {getCustomerName(sale)}
                                </p>
                              </div>

                              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                                <table className="w-full min-w-[600px] text-left text-xs">
                                  <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                      <th className="px-4 py-3">Sản phẩm</th>
                                      <th className="px-4 py-3">SKU</th>
                                      <th className="px-4 py-3">Số lượng</th>
                                      <th className="px-4 py-3">Đơn giá</th>
                                      <th className="px-4 py-3">Thành tiền</th>
                                    </tr>
                                  </thead>

                                  <tbody className="divide-y divide-slate-100">
                                    {sale.items.map((item, index) => (
                                      <tr key={`${item.sku}-${index}`}>
                                        <td className="px-4 py-3 font-medium text-slate-700">
                                          {item.productName}
                                        </td>

                                        <td className="px-4 py-3 text-slate-500">
                                          {item.sku}
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                          {item.quantity}
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                          {formatCurrency(item.unitPrice)}
                                        </td>

                                        <td className="px-4 py-3 font-semibold text-slate-700">
                                          {formatCurrency(item.lineTotal)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              <div className="ml-auto max-w-xs space-y-2 text-sm">
                                <div className="flex justify-between text-slate-500">
                                  <span>Tạm tính</span>
                                  <span>{formatCurrency(sale.subTotal)}</span>
                                </div>

                                <div className="flex justify-between text-slate-500">
                                  <span>Giảm giá</span>
                                  <span>{formatCurrency(sale.discountAmount)}</span>
                                </div>

                                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                                  <span>Tổng cộng</span>
                                  <span>{formatCurrency(sale.totalAmount)}</span>
                                </div>
                              </div>

                              {sale.notes && (
                                <p className="text-xs text-slate-500">
                                  Ghi chú: {sale.notes}
                                </p>
                              )}

                              {sale.status === "cancelled" && (
                                <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-700">
                                  Lý do hủy:{" "}
                                  {sale.cancellationReason || "Không có ghi chú"}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    )}
                  </Fragment>
                ))
              )}
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Hiển thị {filteredSales.length} / {sales.length} hóa đơn đã tải.
          </div>
        </section>

        {/* Modal tạo hóa đơn */}
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-5">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-sale-title"
              className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl"
            >

              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2
                    id="create-sale-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    Tạo hóa đơn bán hàng
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Chọn khách hàng và thêm sản phẩm vào giỏ hàng.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Đóng"
                  disabled={saving}
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="max-h-[72vh] space-y-6 overflow-y-auto p-5">

                {/* Chọn khách hàng */}
                <section>
                  <label className="text-sm font-semibold text-slate-700">
                    Khách hàng
                  </label>

                  <select
                    value={selectedCustomerId}
                    onChange={(event) =>
                      setSelectedCustomerId(event.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">
                      Khách lẻ - không cần chọn khách hàng
                    </option>

                    {customers.map((customer) => (
                      <option
                        key={customer._id}
                        value={customer._id}
                      >
                        {customer.name} - {customer.phone}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Thêm sản phẩm */}
                <section>
                  <h3 className="mb-3 text-sm font-semibold text-slate-700">
                    Thêm sản phẩm
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_110px_auto]">
                    <select
                      value={selectedProductId}
                      onChange={(event) =>
                        setSelectedProductId(event.target.value)
                      }
                      className="min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="">Chọn sản phẩm</option>

                      {products.map((product) => (
                        <option
                          key={product._id}
                          value={product._id}
                          disabled={product.stock <= 0}
                        >
                          {product.name} - {formatCurrency(product.sellingPrice)} (Kho: {product.stock})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      value={selectedQuantity}
                      onChange={(event) =>
                        setSelectedQuantity(event.target.value)
                      }
                      aria-label="Số lượng sản phẩm"
                      className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />

                    <button
                      type="button"
                      onClick={addToCart}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Plus size={17} />
                      Thêm
                    </button>
                  </div>

                  {products.length === 0 && (
                    <p className="mt-2 text-xs text-orange-600">
                      Chưa có sản phẩm đang kinh doanh.
                    </p>
                  )}
                </section>

                {/* Giỏ hàng */}
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <ShoppingCart size={18} />
                    Giỏ hàng ({cart.length} loại sản phẩm)
                  </h3>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[550px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Sản phẩm</th>
                          <th className="px-4 py-3">Đơn giá</th>
                          <th className="px-4 py-3">Số lượng</th>
                          <th className="px-4 py-3">Thành tiền</th>
                          <th className="px-4 py-3">Xóa</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {cart.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-4 py-8 text-center text-slate-400"
                            >
                              Chưa có sản phẩm trong giỏ hàng.
                            </td>
                          </tr>
                        ) : (
                          cart.map((item) => {
                            const product = products.find(
                              (entry) => entry._id === item.productId,
                            );

                            if (!product) return null;

                            return (
                              <tr key={item.productId}>
                                <td className="px-4 py-3">
                                  <p className="font-semibold text-slate-700">
                                    {product.name}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-400">
                                    {product.sku}
                                  </p>
                                </td>

                                <td className="px-4 py-3 text-slate-600">
                                  {formatCurrency(product.sellingPrice)}
                                </td>

                                <td className="px-4 py-3">
                                  <input
                                    type="number"
                                    min="1"
                                    max={product.stock}
                                    value={item.quantity}
                                    onChange={(event) =>
                                      updateCartQuantity(
                                        item.productId,
                                        Number(event.target.value),
                                      )
                                    }
                                    className="w-20 rounded-lg border border-slate-200 px-2 py-2 outline-none focus:border-blue-500"
                                  />

                                  <p className="mt-1 text-xs text-slate-400">
                                    Kho: {product.stock}
                                  </p>
                                </td>

                                <td className="px-4 py-3 font-semibold text-slate-700">
                                  {formatCurrency(
                                    product.sellingPrice * item.quantity,
                                  )}
                                </td>

                                <td className="px-4 py-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeCartItem(item.productId)
                                    }
                                    aria-label={`Xóa ${product.name} khỏi giỏ`}
                                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Phương thức thanh toán và giảm giá */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Phương thức thanh toán
                    </label>

                    <select
                      value={paymentMethod}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value as PaymentMethod)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="cash">Tiền mặt</option>
                      <option value="bank_transfer">Chuyển khoản</option>
                      <option value="card">Thẻ</option>
                      <option value="e_wallet">Ví điện tử</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Giảm giá (VNĐ)
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={discountInput}
                      onChange={(event) =>
                        setDiscountInput(event.target.value)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />

                    {!discountValid && (
                      <p className="mt-1 text-xs text-red-500">
                        Số tiền giảm giá không hợp lệ.
                      </p>
                    )}
                  </div>
                </section>

                {/* Ghi chú */}
                <section>
                  <label className="text-sm font-semibold text-slate-700">
                    Ghi chú hóa đơn
                  </label>

                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={2}
                    maxLength={1000}
                    placeholder="Ghi chú thêm nếu có..."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {notes.length}/1000
                  </p>
                </section>

                {/* Tổng tiền */}
                <section className="rounded-xl bg-slate-50 p-4">
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Tạm tính</span>
                    <span>{formatCurrency(subTotal)}</span>
                  </div>

                  <div className="mt-2 flex justify-between text-sm text-slate-500">
                    <span>Giảm giá</span>
                    <span>
                      {formatCurrency(
                        discountValid ? discountAmount : 0,
                      )}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                    <span>Khách phải thanh toán</span>
                    <span className="text-blue-700">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </section>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {formError}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 p-5 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>

                <button
                  type="button"
                  disabled={
                    saving ||
                    cart.length === 0 ||
                    !discountValid ||
                    !Number.isSafeInteger(discountAmount)
                  }
                  onClick={() => void handleCreateSale()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving && (
                    <Loader2 size={17} className="animate-spin" />
                  )}

                  {saving
                    ? "Đang tạo hóa đơn..."
                    : "Xác nhận bán hàng"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal hủy hóa đơn */}
        {cancelTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cancel-sale-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Ban size={21} />
                </div>

                <button
                  type="button"
                  aria-label="Đóng"
                  disabled={canceling}
                  onClick={() => setCancelTarget(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <h2
                id="cancel-sale-title"
                className="text-lg font-bold text-slate-900"
              >
                Hủy hóa đơn
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Bạn đang yêu cầu hủy hóa đơn{" "}
                <strong className="text-slate-800">
                  {cancelTarget.invoiceNumber}
                </strong>
                . Sản phẩm trong hóa đơn sẽ được hoàn trả tồn kho.
              </p>

              <label className="mt-5 block text-sm font-medium text-slate-700">
                Lý do hủy *
              </label>

              <textarea
                value={cancelReason}
                onChange={(event) =>
                  setCancelReason(event.target.value)
                }
                rows={3}
                maxLength={500}
                placeholder="Nhập lý do hủy hóa đơn..."
                className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {cancelReason.length}/500
              </p>

              {cancelError && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {cancelError}
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={canceling}
                  onClick={() => setCancelTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Đóng
                </button>

                <button
                  type="button"
                  disabled={canceling || !cancelReason.trim()}
                  onClick={() => void handleCancelSale()}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {canceling && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {canceling ? "Đang hủy..." : "Xác nhận hủy"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
