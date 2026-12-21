import mongoose from "mongoose";

import Product from "../models/Product.js";
import Category from "../models/Category.js";

// Tạo lỗi có mã HTTP
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Kiểm tra danh mục trước khi gắn vào sản phẩm
const validateCategoryRef = async (categoryRef) => {
  if (categoryRef === null || categoryRef === "") {
    return null;
  }

  if (!mongoose.isValidObjectId(categoryRef)) {
    throw createError(400, "Invalid category ID");
  }

  const category = await Category.findOne({
    _id: categoryRef,
    isActive: true,
  });

  if (!category) {
    throw createError(404, "Category not found or inactive");
  }

  return category._id;
};

// Hàm xử lý lỗi dùng chung
const handleProductError = (res, error) => {
  console.error("Product API error:", error.message);

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Product SKU already exists",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// 1. Thêm sản phẩm
export const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body };

    if (productData.categoryRef !== undefined) {
      productData.categoryRef = await validateCategoryRef(
        productData.categoryRef
      );
    }

    const product = await Product.create(productData);

    await product.populate("categoryRef", "name");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// 2. Lấy danh sách sản phẩm
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .populate("categoryRef", "name");

    return res.status(200).json({
      success: true,
      total: products.length,
      data: products,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// 3. Lấy chi tiết sản phẩm
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id)
      .populate("categoryRef", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// 4. Cập nhật sản phẩm
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const allowedFields = [
      "name",
      "sku",
      "brand",
      "model",
      "category",
      "categoryRef",
      "costPrice",
      "sellingPrice",
      "stock",
      "lowStockThreshold",
      "supplier",
      "description",
      "imageUrl",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Kiểm tra danh mục khi thay đổi liên kết
    if (updates.categoryRef !== undefined) {
      updates.categoryRef = await validateCategoryRef(
        updates.categoryRef
      );
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("categoryRef", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// 5. Xóa sản phẩm
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};