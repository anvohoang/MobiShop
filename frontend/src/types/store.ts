export type StoreCategory = {
  _id: string;
  name: string;
  description?: string;
};

export type StoreProduct = {
  _id: string;
  name: string;
  brand: string;
  model?: string;
  category?: string;
  categoryRef?: { _id: string; name: string } | string | null;
  sellingPrice: number;
  description?: string;
  imageUrl?: string;
  inStock: boolean;
};

export type StoreOrderResult = {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  status: "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
};
