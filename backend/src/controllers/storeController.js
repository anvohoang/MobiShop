import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

// Public catalog: expose only active products and never expose internal cost/supplier fields.
export const getStoreProducts = async (_req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .select("name brand model category categoryRef sellingPrice description imageUrl stock createdAt")
      .populate({ path: "categoryRef", select: "name", match: { isActive: true } })
      .sort({ createdAt: -1 })
      .lean();

    const data = products.map(({ stock, ...product }) => ({
      ...product,
      inStock: stock > 0,
    }));

    return res.status(200).json({ success: true, total: data.length, data });
  } catch (error) {
    console.error("Store products error:", error);
    return res.status(500).json({ success: false, message: "Unable to load products" });
  }
};

export const getStoreProductById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne({ _id: id, isActive: true })
      .select("name brand model category categoryRef sellingPrice description imageUrl stock")
      .populate({ path: "categoryRef", select: "name", match: { isActive: true } })
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const { stock, ...publicProduct } = product;
    return res.status(200).json({
      success: true,
      data: { ...publicProduct, inStock: stock > 0 },
    });
  } catch (error) {
    console.error("Store product detail error:", error);
    return res.status(500).json({ success: false, message: "Unable to load product" });
  }
};

export const getStoreCategories = async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select("name description")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({ success: true, total: categories.length, data: categories });
  } catch (error) {
    console.error("Store categories error:", error);
    return res.status(500).json({ success: false, message: "Unable to load categories" });
  }
};
