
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
