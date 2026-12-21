import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

// Xử lý lỗi dùng chung
const handleCategoryError = (res, error) => {
  console.error("Category API error:", error.message);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Category name already exists",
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

// 1. Tạo danh mục
export const createCategory = async (req, res) => {
  try {
    const { name, description = "" } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    return handleCategoryError(res, error);
  }
};

// 2. Lấy danh sách danh mục
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      total: categories.length,
      data: categories,
    });
  } catch (error) {
    return handleCategoryError(res, error);
  }
};

// 3. Xem chi tiết danh mục
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    return handleCategoryError(res, error);
  }
};

// 4. Cập nhật danh mục
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    if (
      updates.name !== undefined &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name cannot be empty",
      });
    }

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    const category = await Category.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    return handleCategoryError(res, error);
  }
};

// 5. Xóa danh mục
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Không xóa danh mục đang được sản phẩm sử dụng
    const productCount = await Product.countDocuments({
      categoryRef: id,
    });

    if (productCount > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete category because products are using it",
        productCount,
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    return handleCategoryError(res, error);
  }
};