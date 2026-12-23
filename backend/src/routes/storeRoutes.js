import express from "express";
import {
  getStoreProducts,
  getStoreProductById,
  getStoreCategories,
} from "../controllers/storeController.js";
import {
  createStoreOrder,
  getStoreOrders,
  updateStoreOrderStatus,
} from "../controllers/storeOrderController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public catalog and guest checkout.
router.get("/products", getStoreProducts);
router.get("/products/:id", getStoreProductById);
router.get("/categories", getStoreCategories);
router.post("/orders", createStoreOrder);

// Staff/admin order operations.
router.get("/orders", protect, authorize("admin", "staff"), getStoreOrders);
router.patch("/orders/:id/status", protect, authorize("admin", "staff"), updateStoreOrderStatus);

export default router;
