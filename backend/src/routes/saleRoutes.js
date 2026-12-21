
import express from "express";

import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/saleController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Tất cả API bán hàng đều yêu cầu đăng nhập
router.use(protect);

// Lấy danh sách hóa đơn và tạo hóa đơn
router.route("/")
  .get(getSales)
  .post(createSale);

// Xem chi tiết hóa đơn
router.get("/:id", getSaleById);

export default router;
