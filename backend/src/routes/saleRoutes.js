import express from "express";

import {
  createSale,
  getSales,
  getSaleById,
  cancelSale,
} from "../controllers/saleController.js";

import {
  protect,
  authorize,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Tất cả API bán hàng đều yêu cầu đăng nhập
router.use(protect);

// Lấy danh sách hóa đơn và tạo hóa đơn
router.route("/")
  .get(getSales)
  .post(createSale);

// Hủy hóa đơn: chỉ Admin được phép thực hiện
router.post(
  "/:id/cancel",
  authorize("admin"),
  cancelSale
);

// Xem chi tiết hóa đơn
router.get("/:id", getSaleById);

export default router;