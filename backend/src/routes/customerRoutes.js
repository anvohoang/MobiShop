
import express from "express";

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customerController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Yêu cầu đăng nhập
router.use(protect);

// Danh sách và thêm khách hàng
router.route("/")
  .get(getCustomers)
  .post(createCustomer);

// Chi tiết, cập nhật và xóa
router.route("/:id")
  .get(getCustomerById)
  .put(updateCustomer)
  .delete(deleteCustomer);

export default router;
