
import express from "express";

import {
  register,
  login,
  refreshAccessToken,
  logout,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Đăng ký tài khoản Staff
router.post("/register", register);

// Đăng nhập
router.post("/login", login);

// Làm mới Access Token
router.post("/refresh", refreshAccessToken);

// Đăng xuất
router.post("/logout", logout);

// Lấy thông tin người dùng hiện tại
router.get("/me", protect, getMe);

export default router;
