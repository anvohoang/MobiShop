
export type Supplier = {
  _id: string;
  name: string;
  code: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type SupplierInput = {
  name: string;
  code: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  description?: string;
  isActive?: boolean;
};

export type SupplierListResponse = {
  success: boolean;
  total: number;
  data: Supplier[];
};

export type SupplierResponse = {
  success: boolean;
  message?: string;
  data: Supplier;
};

export type SupplierDeleteResponse = {
  success: boolean;
  message: string;
};
