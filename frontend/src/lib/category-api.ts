
import type {
  CategoryInput,
  CategoryListResponse,
  CategoryResponse,
  CategoryDeleteResponse,
} from "@/types/category";

type AuthenticatedRequest = <T>(
  path: string,
  options?: RequestInit,
) => Promise<T>;

// Lấy danh sách danh mục
export function getCategories(
  request: AuthenticatedRequest,
): Promise<CategoryListResponse> {
  return request<CategoryListResponse>("/categories");
}

// Lấy chi tiết danh mục
export function getCategoryById(
  request: AuthenticatedRequest,
  id: string,
): Promise<CategoryResponse> {
  return request<CategoryResponse>(
    `/categories/${encodeURIComponent(id)}`,
  );
}

// Thêm danh mục
export function createCategory(
  request: AuthenticatedRequest,
  input: CategoryInput,
): Promise<CategoryResponse> {
  return request<CategoryResponse>("/categories", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Cập nhật danh mục
export function updateCategory(
  request: AuthenticatedRequest,
  id: string,
  input: CategoryInput,
): Promise<CategoryResponse> {
  return request<CategoryResponse>(
    `/categories/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

// Xóa danh mục
export function deleteCategory(
  request: AuthenticatedRequest,
  id: string,
): Promise<CategoryDeleteResponse> {
  return request<CategoryDeleteResponse>(
    `/categories/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}
