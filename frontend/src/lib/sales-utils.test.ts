
import { describe, expect, it } from "vitest";

import {
  calculateCartSubtotal,
  calculateDiscountedTotal,
  formatVndCurrency,
  isValidDiscount,
  isValidStockQuantity,
} from "./sales-utils";

describe("MobiShop - Sales calculation tests", () => {
  // Test 1
  it("calculates subtotal for multiple products", () => {
    const subtotal = calculateCartSubtotal([
      { unitPrice: 10000000, quantity: 2 },
      { unitPrice: 5000000, quantity: 1 },
    ]);

    expect(subtotal).toBe(25000000);
  });

  // Test 2
  it("returns zero when cart is empty", () => {
    expect(calculateCartSubtotal([])).toBe(0);
  });

  // Test 3
  it("accepts quantity within available stock", () => {
    expect(isValidStockQuantity(3, 10)).toBe(true);
  });

  // Test 4
  it("accepts quantity equal to available stock", () => {
    expect(isValidStockQuantity(10, 10)).toBe(true);
  });

  // Test 5
  it("rejects quantity greater than stock", () => {
    expect(isValidStockQuantity(11, 10)).toBe(false);
  });

  // Test 6
  it("rejects zero, negative and decimal quantities", () => {
    expect(isValidStockQuantity(0, 10)).toBe(false);
    expect(isValidStockQuantity(-1, 10)).toBe(false);
    expect(isValidStockQuantity(1.5, 10)).toBe(false);
  });

  // Test 7
  it("accepts valid discount amounts", () => {
    expect(isValidDiscount(1000000, 0)).toBe(true);
    expect(isValidDiscount(1000000, 200000)).toBe(true);
    expect(isValidDiscount(1000000, 1000000)).toBe(true);
  });

  // Test 8
  it("rejects invalid discount amounts", () => {
    expect(isValidDiscount(1000000, 1200000)).toBe(false);
    expect(isValidDiscount(1000000, -100)).toBe(false);
    expect(isValidDiscount(1000000, 100.5)).toBe(false);
  });

  // Test 9
  it("calculates total after discount", () => {
    expect(
      calculateDiscountedTotal(1000000, 200000),
    ).toBe(800000);
  });

  // Test 10
  it("formats Vietnamese currency correctly", () => {
    expect(formatVndCurrency(125000)).toContain("125.000");
  });
});
