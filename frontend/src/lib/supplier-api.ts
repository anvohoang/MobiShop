
import type {
  SupplierInput,
  SupplierListResponse,
  SupplierResponse,
  SupplierDeleteResponse,
} from "@/types/supplier";

type AuthenticatedRequest = <T>(
  path: string,
  options?: RequestInit,
) => Promise<T>;

// Lấy danh sách nhà cung cấp
export function getSuppliers(
  request: AuthenticatedRequest,
): Promise<SupplierListResponse> {
  return request<SupplierListResponse>("/suppliers");
}

// Lấy chi tiết nhà cung cấp
export function getSupplierById(
  request: AuthenticatedRequest,
  id: string,
): Promise<SupplierResponse> {
  return request<SupplierResponse>(
    `/suppliers/${encodeURIComponent(id)}`,
  );
}

// Thêm nhà cung cấp
export function createSupplier(
  request: AuthenticatedRequest,
  input: SupplierInput,
): Promise<SupplierResponse> {
  return request<SupplierResponse>("/suppliers", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Cập nhật nhà cung cấp
export function updateSupplier(
  request: AuthenticatedRequest,
  id: string,
  input: SupplierInput,
): Promise<SupplierResponse> {
  return request<SupplierResponse>(
    `/suppliers/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// Xóa nhà cung cấp
export function deleteSupplier(
  request: AuthenticatedRequest,
  id: string,
): Promise<SupplierDeleteResponse> {
  return request<SupplierDeleteResponse>(
    `/suppliers/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}
