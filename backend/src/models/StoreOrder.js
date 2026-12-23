import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true, trim: true, maxlength: 120 },
    sku: { type: String, required: true, trim: true, uppercase: true },
    quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const storeOrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^[0-9+\-\s()]{9,15}$/,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      match: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    shippingAddress: { type: String, required: true, trim: true, maxlength: 255 },
    note: { type: String, trim: true, default: "", maxlength: 500 },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: (items) => Array.isArray(items) && items.length > 0,
    },
    subTotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["cash_on_delivery"], default: "cash_on_delivery" },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipping", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true, versionKey: false }
);

storeOrderSchema.index({ createdAt: -1 });
storeOrderSchema.index({ phone: 1, createdAt: -1 });
storeOrderSchema.index({ status: 1, createdAt: -1 });

const StoreOrder = mongoose.model("StoreOrder", storeOrderSchema);
export default StoreOrder;
