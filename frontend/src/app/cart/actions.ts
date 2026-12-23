"use server";

import { z } from "zod";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{9,15}$/),
  email: z.string().trim().email().or(z.literal("")),
  shippingAddress: z.string().trim().min(8).max(255),
  note: z.string().max(500),
  items: z.array(z.object({
    productId: z.string().regex(/^[a-f\d]{24}$/i),
    quantity: z.number().int().min(1).max(10),
  })).min(1).max(30),
});

type CheckoutInput = z.infer<typeof checkoutSchema>;
type ActionResult = {
  success: boolean;
  message: string;
  data?: {
    _id: string;
    orderNumber: string;
    totalAmount: number;
    status: "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
  };
};

export async function submitStoreOrderAction(input: CheckoutInput): Promise<ActionResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message || "Thông tin đặt hàng không hợp lệ." };
  }

  const apiBase = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  try {
    const response = await fetch(`${apiBase.replace(/\/$/, "")}/store/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
    });

    const payload = await response.json() as {
      success?: boolean;
      message?: string;
      data?: ActionResult["data"];
    };

    if (!response.ok || !payload.success || !payload.data) {
      return {
        success: false,
        message: payload.message || `Không thể đặt hàng (mã lỗi ${response.status}).`,
      };
    }

    return {
      success: true,
      message: payload.message || "Đặt hàng thành công.",
      data: payload.data,
    };
  } catch {
    return { success: false, message: "Không thể kết nối máy chủ đặt hàng. Vui lòng thử lại." };
  }
}
