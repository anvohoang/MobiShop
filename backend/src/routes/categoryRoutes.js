import express from "express";

import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import {
  protect,
  authorize,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Tất cả API danh mục đều yêu cầu đăng nhập
router.use(protect);

// Xem danh sách và tạo danh mục
router.route("/")
  .get(getCategories)
  .post(authorize("admin"), createCategory);

// Xem, cập nhật và xóa danh mục
router.route("/:id")
  .get(getCategoryById)
  .put(authorize("admin"), updateCategory)
  .delete(authorize("admin"), deleteCategory);

export default router;