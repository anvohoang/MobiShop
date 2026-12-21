import express from "express";

import {
  createSale,
  getSales,
  getSaleById,
  cancelSale,
  exportSalesExcel,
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

// Xuất danh sách hóa đơn ra Excel - chỉ Admin
router.get(
  "/export/excel",
  authorize("admin"),
  exportSalesExcel
);

// Hủy hóa đơn - chỉ Admin
router.post(
  "/:id/cancel",
  authorize("admin"),
  cancelSale
);

// Xem chi tiết hóa đơn
router.get("/:id", getSaleById);

export default router;