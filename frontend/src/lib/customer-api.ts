
import type {
  CustomerInput,
  CustomerListResponse,
  CustomerResponse,
  CustomerDeleteResponse,
} from "@/types/customer";

type AuthenticatedRequest = <T>(
  path: string,
  options?: RequestInit,
) => Promise<T>;

// Lấy danh sách khách hàng
export function getCustomers(
  request: AuthenticatedRequest,
): Promise<CustomerListResponse> {
  return request<CustomerListResponse>("/customers");
}

// Lấy chi tiết khách hàng
export function getCustomerById(
  request: AuthenticatedRequest,
  id: string,
): Promise<CustomerResponse> {
  return request<CustomerResponse>(
    `/customers/${encodeURIComponent(id)}`,
  );
}

// Thêm khách hàng
export function createCustomer(
  request: AuthenticatedRequest,
  input: CustomerInput,
): Promise<CustomerResponse> {
  return request<CustomerResponse>("/customers", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Cập nhật khách hàng
export function updateCustomer(
  request: AuthenticatedRequest,
  id: string,
  input: CustomerInput,
): Promise<CustomerResponse> {
  return request<CustomerResponse>(
    `/customers/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// Xóa khách hàng
export function deleteCustomer(
  request: AuthenticatedRequest,
  id: string,
): Promise<CustomerDeleteResponse> {
  return request<CustomerDeleteResponse>(
    `/customers/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}
