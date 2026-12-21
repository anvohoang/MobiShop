import mongoose from "mongoose";

// Chi tiết từng sản phẩm trong hóa đơn
const saleItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Lưu tên sản phẩm tại thời điểm bán
    productName: {
      type: String,
      required: true,
      trim: true,
    },

    // Lưu mã sản phẩm tại thời điểm bán
    sku: {
      type: String,
      required: true,
      trim: true,
    },

    // Số lượng bán
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    // Giá bán tại thời điểm giao dịch
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Giá vốn tại thời điểm giao dịch
    unitCost: {
      type: Number,
      required: true,
      min: 0,
    },

    // Thành tiền của sản phẩm
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

// Cấu trúc hóa đơn bán hàng
const saleSchema = new mongoose.Schema(
  {
    // Mã hóa đơn
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    // Khách hàng
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },

    // Nhân viên thực hiện giao dịch
    cashier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Danh sách sản phẩm được bán
    items: {
      type: [saleItemSchema],
      required: true,
      validate: {
        validator: (items) =>
          Array.isArray(items) && items.length > 0,
        message: "Sale must contain at least one product",
      },
    },

    // Tổng tiền trước giảm giá
    subTotal: {
      type: Number,
      required: true,
      min: 0,
    },

    // Số tiền được giảm
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Tổng tiền phải thanh toán
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Phương thức thanh toán
    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "bank_transfer",
        "card",
        "e_wallet",
      ],
      default: "cash",
    },

    // Trạng thái thanh toán
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded"],
      default: "paid",
    },

    // Trạng thái hóa đơn
    status: {
      type: String,
      enum: ["completed", "cancelled"],
      default: "completed",
    },

    // Thời điểm hủy hóa đơn
    cancelledAt: {
      type: Date,
      default: null,
    },

    // Admin thực hiện hủy hóa đơn
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Lý do hủy hóa đơn
    cancellationReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    // Ghi chú
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Tạo chỉ mục phục vụ tìm kiếm
saleSchema.index({ createdAt: -1 });
saleSchema.index({ customer: 1 });
saleSchema.index({ cashier: 1 });
saleSchema.index({ status: 1 });

// Tạo Sale Model
const Sale = mongoose.model("Sale", saleSchema);

export default Sale;