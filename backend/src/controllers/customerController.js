
import mongoose from "mongoose";
import Customer from "../models/Customer.js";

// Xử lý lỗi chung cho Customer API
const handleCustomerError = (res, error) => {
  console.error("Customer API error:", error.message);

  // Kiểm tra số điện thoại bị trùng
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Customer phone number already exists",
    });
  }

  // Lỗi dữ liệu không hợp lệ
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

// 1. Thêm khách hàng
export const createCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      address,
      notes,
    } = req.body;

    const customer = await Customer.create({
      name,
      phone,
      email,
      address,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    return handleCustomerError(res, error);
  }
};

// 2. Lấy danh sách khách hàng
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      total: customers.length,
      data: customers,
    });
  } catch (error) {
    return handleCustomerError(res, error);
  }
};

// 3. Xem chi tiết khách hàng
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findById(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    return handleCustomerError(res, error);
  }
};

// 4. Cập nhật khách hàng
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    // Chỉ cho phép cập nhật các trường này
    const allowedFields = [
      "name",
      "phone",
      "email",
      "address",
      "notes",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const customer = await Customer.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    return handleCustomerError(res, error);
  }
};

// 5. Xóa khách hàng
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findByIdAndDelete(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    return handleCustomerError(res, error);
  }
};
