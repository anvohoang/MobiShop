
import express from "express";

import {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} from "../controllers/supplierController.js";

const router = express.Router();

// Lấy danh sách và thêm nhà cung cấp
router.route("/")
  .get(getSuppliers)
  .post(createSupplier);

// Xem, cập nhật và xóa nhà cung cấp theo ID
router.route("/:id")
  .get(getSupplierById)
  .put(updateSupplier)
  .delete(deleteSupplier);

export default router;
