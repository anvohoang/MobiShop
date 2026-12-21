
import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

const router = express.Router();

// Lấy danh sách và thêm sản phẩm
router.route("/")
  .get(getProducts)
  .post(createProduct);

// Xem, sửa và xóa sản phẩm theo ID
router.route("/:id")
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

export default router;
