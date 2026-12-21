
import express from "express";

import {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} from "../controllers/supplierController.js";

import {
  protect,
  authorize,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Yêu cầu đăng nhập và phải là Admin
router.use(protect);
router.use(authorize("admin"));

// Danh sách và thêm nhà cung cấp
router.route("/")
  .get(getSuppliers)
  .post(createSupplier);

// Chi tiết, cập nhật và xóa
router.route("/:id")
  .get(getSupplierById)
  .put(updateSupplier)
  .delete(deleteSupplier);

export default router;
