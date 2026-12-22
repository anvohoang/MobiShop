import { ApiError } from "@/lib/api";

import type {
  CreateSaleInput,
  CancelSaleInput,
  SaleListResponse,
  SaleResponse,
} from "@/types/sale";

type AuthenticatedRequest = <T>(
  path: string,
  options?: RequestInit,
) => Promise<T>;

// Lấy danh sách tối đa 100 hóa đơn mới nhất
export function getSales(
  request: AuthenticatedRequest,
): Promise<SaleListResponse> {
  return request<SaleListResponse>("/sales");
}

// Lấy chi tiết một hóa đơn
export function getSaleById(
  request: AuthenticatedRequest,
  id: string,
): Promise<SaleResponse> {
  return request<SaleResponse>(
    `/sales/${encodeURIComponent(id)}`,
  );
}

// Tạo hóa đơn bán hàng
export function createSale(
  request: AuthenticatedRequest,
  input: CreateSaleInput,
): Promise<SaleResponse> {
  return request<SaleResponse>("/sales", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Hủy hóa đơn - chỉ Admin
export function cancelSale(
  request: AuthenticatedRequest,
  id: string,
  input: CancelSaleInput,
): Promise<SaleResponse> {
  return request<SaleResponse>(
    `/sales/${encodeURIComponent(id)}/cancel`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}


const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Tải báo cáo bán hàng Excel dành cho Admin
export async function downloadSalesExcel(accessToken: string): Promise<{
  blob: Blob;
  filename: string;
}> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/sales/export/excel`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra backend.",
      0,
      null,
    );
  }

  if (!response.ok) {
    const responseText = await response.text();
    let payload: unknown = null;

    if (responseText) {
      try {
        payload = JSON.parse(responseText);
      } catch {
        payload = responseText;
      }
    }

    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Không thể xuất Excel (${response.status})`;

    throw new ApiError(message, response.status, payload);
  }

  const blob = await response.blob();

  const disposition =
    response.headers.get("content-disposition") || "";

  const utf8Match = disposition.match(
    /filename\*=UTF-8''([^;]+)/i,
  );

  const normalMatch = disposition.match(
    /filename="?([^";]+)"?/i,
  );

  let filename = "mobishop-sales-report.xlsx";

  const rawFilename = utf8Match?.[1] || normalMatch?.[1];

  if (rawFilename) {
    try {
      filename = decodeURIComponent(rawFilename.trim());
    } catch {
      filename = rawFilename.trim();
    }
  }

  return { blob, filename };
}
