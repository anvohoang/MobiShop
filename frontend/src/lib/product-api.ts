
import type {
  ProductInput,
  ProductListResponse,
  ProductResponse,
  ProductDeleteResponse,
} from "@/types/product";

type AuthenticatedRequest = <T>(
  path: string,
  options?: RequestInit,
) => Promise<T>;

// Lấy toàn bộ danh sách sản phẩm
export function getProducts(
  request: AuthenticatedRequest,
): Promise<ProductListResponse> {
  return request<ProductListResponse>("/products");
}

// Lấy chi tiết sản phẩm
export function getProductById(
  request: AuthenticatedRequest,
  id: string,
): Promise<ProductResponse> {
  return request<ProductResponse>(
    `/products/${encodeURIComponent(id)}`,
  );
}

// Thêm sản phẩm
export function createProduct(
  request: AuthenticatedRequest,
  input: ProductInput,
): Promise<ProductResponse> {
  return request<ProductResponse>("/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Cập nhật sản phẩm
export function updateProduct(
  request: AuthenticatedRequest,
  id: string,
  input: Partial<ProductInput>,
): Promise<ProductResponse> {
  return request<ProductResponse>(
    `/products/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// Xóa sản phẩm (backend chỉ cho Admin)
export function deleteProduct(
  request: AuthenticatedRequest,
  id: string,
): Promise<ProductDeleteResponse> {
  return request<ProductDeleteResponse>(
    `/products/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}
