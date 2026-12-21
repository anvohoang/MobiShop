
import express from "express";

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customerController.js";

const router = express.Router();

// Lấy danh sách và thêm khách hàng
router.route("/")
  .get(getCustomers)
  .post(createCustomer);

// Xem, sửa và xóa khách hàng theo ID
router.route("/:id")
  .get(getCustomerById)
  .put(updateCustomer)
  .delete(deleteCustomer);

export default router;
