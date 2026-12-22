
export type ProductCategory =
  | "phone"
  | "tablet"
  | "accessory"
  | "smartwatch"
  | "other";

export type CategorySummary = {
  _id: string;
  name: string;
};

export type Product = {
  _id: string;
  name: string;
  sku: string;
  brand: string;
  model?: string;
  category: ProductCategory;
  categoryRef: string | CategorySummary | null;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  supplier: string | null;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductInput = {
  name: string;
  sku: string;
  brand: string;
  model?: string;
  category?: ProductCategory;
  categoryRef?: string | null;
  costPrice: number;
  sellingPrice: number;
  stock?: number;
  lowStockThreshold?: number;
  supplier?: string | null;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
};

export type ProductListResponse = {
  success: boolean;
  total: number;
  data: Product[];
};

export type ProductResponse = {
  success: boolean;
  message?: string;
  data: Product;
};

export type ProductDeleteResponse = {
  success: boolean;
  message: string;
};
