
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    // Họ và tên khách hàng
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
      maxlength: 120,
    },

    // Số điện thoại
    phone: {
      type: String,
      required: [true, "Customer phone is required"],
      unique: true,
      trim: true,
      match: [
        /^[0-9+\-\s()]{9,15}$/,
        "Invalid phone number",
      ],
    },

    // Email
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      match: [
        /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Invalid email address",
      ],
    },

    // Địa chỉ
    address: {
      type: String,
      trim: true,
      default: "",
      maxlength: 255,
    },

    // Ghi chú khách hàng
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    // Trạng thái khách hàng
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Tìm kiếm theo tên và số điện thoại
customerSchema.index({
  name: "text",
  phone: "text",
});

const Customer = mongoose.model(
  "Customer",
  customerSchema
);

export default Customer;
