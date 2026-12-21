
import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    // Tên nhà cung cấp
    name: {
      type: String,
      required: [true, "Supplier name is required"],
      trim: true,
      maxlength: 150,
    },

    // Mã nhà cung cấp
    code: {
      type: String,
      required: [true, "Supplier code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    // Người liên hệ
    contactPerson: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },

    // Số điện thoại
    phone: {
      type: String,
      required: [true, "Supplier phone is required"],
      trim: true,
      match: [
        /^[0-9+\-\s()]{9,15}$/,
        "Invalid supplier phone number",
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

    // Mô tả nhà cung cấp
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    // Trạng thái hợp tác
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

// Tạo chỉ mục tìm kiếm
supplierSchema.index({
  name: "text",
  code: "text",
});

const Supplier = mongoose.model("Supplier", supplierSchema);

export default Supplier;
