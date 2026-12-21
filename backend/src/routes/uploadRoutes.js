import express from "express";

import {
  uploadProductImage,
} from "../controllers/uploadController.js";

import {
  protect,
  authorize,
} from "../middlewares/authMiddleware.js";

import {
  uploadSingleImage,
} from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Chỉ Admin được phép upload ảnh sản phẩm
router.post(
  "/products/:id/image",
  protect,
  authorize("admin"),
  uploadSingleImage,
  uploadProductImage
);

export default router;