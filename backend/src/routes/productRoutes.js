
import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import {
  protect,
  authorize,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Tất cả API sản phẩm yêu cầu đăng nhập
router.use(protect);

// Danh sách và thêm sản phẩm
router.route("/")
  .get(getProducts)
  .post(createProduct);

// Xem, cập nhật và xóa sản phẩm
router.route("/:id")
  .get(getProductById)
  .put(updateProduct)
  .delete(authorize("admin"), deleteProduct);

export default router;
