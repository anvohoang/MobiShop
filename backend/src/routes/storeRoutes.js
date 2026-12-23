import express from "express";
import {
  getStoreProducts,
  getStoreProductById,
  getStoreCategories,
} from "../controllers/storeController.js";

const router = express.Router();

// Public read-only catalog. Management APIs remain protected.
router.get("/products", getStoreProducts);
router.get("/products/:id", getStoreProductById);
router.get("/categories", getStoreCategories);

export default router;
