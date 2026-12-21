
import mongoose from "mongoose";

// Định nghĩa cấu trúc dữ liệu sản phẩm
const productSchema = new mongoose.Schema(
  {
    // Tên sản phẩm
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 120,
    },

    // Mã sản phẩm - không được trùng
    sku: {
      type: String,
      required: [true, "Product SKU is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    // Thương hiệu
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },

    // Model thiết bị
    model: {
      type: String,
      trim: true,
      default: "",
    },

    // Phân loại sản phẩm
    category: {
      type: String,
      enum: ["phone", "tablet", "accessory", "smartwatch", "other"],
      default: "phone",
    },

    // Giá nhập
    costPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Giá bán
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Số lượng tồn kho
    stock: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be an integer",
      },
    },

    // Ngưỡng cảnh báo hàng sắp hết
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },

    // Nhà cung cấp
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      default: null,
    },

    // Mô tả sản phẩm
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    // Đường dẫn hình ảnh
    imageUrl: {
      type: String,
      default: "",
    },

    // Trạng thái kinh doanh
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

// Tạo chỉ mục hỗ trợ tìm kiếm sản phẩm
productSchema.index({
  name: "text",
  brand: "text",
  model: "text",
});

// Tạo Model Product
const Product = mongoose.model("Product", productSchema);

export default Product;
