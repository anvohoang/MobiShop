
export type Category = {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CategoryInput = {
  name: string;
  description?: string;
  isActive?: boolean;
};

export type CategoryListResponse = {
  success: boolean;
  total: number;
  data: Category[];
};

export type CategoryResponse = {
  success: boolean;
  message?: string;
  data: Category;
};

export type CategoryDeleteResponse = {
  success: boolean;
  message: string;
  productCount?: number;
};
