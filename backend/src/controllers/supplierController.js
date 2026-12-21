
import mongoose from "mongoose";
import Supplier from "../models/Supplier.js";

// Xử lý lỗi chung cho Supplier API
const handleSupplierError = (res, error) => {
  console.error("Supplier API error:", error.message);

  // Mã nhà cung cấp bị trùng
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Supplier code already exists",
    });
  }

  // Dữ liệu không hợp lệ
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

// 1. Thêm nhà cung cấp
export const createSupplier = async (req, res) => {
  try {
    const {
      name,
      code,
      contactPerson,
      phone,
      email,
      address,
      description,
    } = req.body;

    const supplier = await Supplier.create({
      name,
      code,
      contactPerson,
      phone,
      email,
      address,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Supplier created successfully",
      data: supplier,
    });
  } catch (error) {
    return handleSupplierError(res, error);
  }
};

// 2. Lấy danh sách nhà cung cấp
export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      total: suppliers.length,
      data: suppliers,
    });
  } catch (error) {
    return handleSupplierError(res, error);
  }
};

// 3. Xem chi tiết nhà cung cấp
export const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID",
      });
    }

    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    return handleSupplierError(res, error);
  }
};

// 4. Cập nhật nhà cung cấp
export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID",
      });
    }

    const allowedFields = [
      "name",
      "code",
      "contactPerson",
      "phone",
      "email",
      "address",
      "description",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const supplier = await Supplier.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully",
      data: supplier,
    });
  } catch (error) {
    return handleSupplierError(res, error);
  }
};

// 5. Xóa nhà cung cấp
export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID",
      });
    }

    const supplier = await Supplier.findByIdAndDelete(id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    return handleSupplierError(res, error);
  }
};
