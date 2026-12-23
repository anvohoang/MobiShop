
export type SaleCalculationItem = {
  unitPrice: number;
  quantity: number;
};

// Định dạng tiền Việt Nam
export function formatVndCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

// Tính tổng tiền sản phẩm trong giỏ hàng
export function calculateCartSubtotal(
  items: readonly SaleCalculationItem[],
): number {
  return items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
}

// Kiểm tra số lượng bán có hợp lệ với tồn kho không
export function isValidStockQuantity(
  quantity: number,
  availableStock: number,
): boolean {
  return (
    Number.isSafeInteger(quantity) &&
    quantity > 0 &&
    Number.isSafeInteger(availableStock) &&
    availableStock >= 0 &&
    quantity <= availableStock
  );
}

// Kiểm tra số tiền giảm giá
export function isValidDiscount(
  subtotal: number,
  discountAmount: number,
): boolean {
  return (
    Number.isSafeInteger(subtotal) &&
    subtotal >= 0 &&
    Number.isSafeInteger(discountAmount) &&
    discountAmount >= 0 &&
    discountAmount <= subtotal
  );
}

// Tính tổng tiền sau khi giảm giá
export function calculateDiscountedTotal(
  subtotal: number,
  discountAmount: number,
): number {
  return subtotal - discountAmount;
}
