
export type PaymentMethod =
  | "cash"
  | "bank_transfer"
  | "card"
  | "e_wallet";

export type SaleStatus = "completed" | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

export type SalePerson = {
  _id?: string;
  name: string;
  phone?: string;
  email?: string;
};

export type SaleItem = {
  product: string | {
    _id: string;
    name: string;
    sku: string;
  };
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  lineTotal: number;
};

export type Sale = {
  _id: string;
  invoiceNumber: string;
  customer: SalePerson | string | null;
  cashier: SalePerson | string;
  items: SaleItem[];
  subTotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: SaleStatus;
  notes: string;
  cancellationReason?: string;
  cancelledAt?: string | null;
  cancelledBy?: SalePerson | string | null;
  createdAt: string;
  updatedAt?: string;
};

export type CreateSaleInput = {
  customerId?: string;
  items: {
    productId: string;
    quantity: number;
  }[];
  paymentMethod: PaymentMethod;
  discountAmount: number;
  notes: string;
};

export type CancelSaleInput = {
  cancellationReason: string;
};

export type SaleListResponse = {
  success: boolean;
  total: number;
  data: Sale[];
};

export type SaleResponse = {
  success: boolean;
  message?: string;
  data: Sale;
};
