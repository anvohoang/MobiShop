
export type Customer = {
  _id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CustomerInput = {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  isActive?: boolean;
};

export type CustomerListResponse = {
  success: boolean;
  total: number;
  data: Customer[];
};

export type CustomerResponse = {
  success: boolean;
  message?: string;
  data: Customer;
};

export type CustomerDeleteResponse = {
  success: boolean;
  message: string;
};
