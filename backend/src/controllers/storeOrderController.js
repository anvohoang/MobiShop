import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import Product from "../models/Product.js";
import StoreOrder from "../models/StoreOrder.js";

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const createStoreOrder = async (req, res) => {
  let session;
  try {
    const {
      customerName,
      phone,
      email = "",
      shippingAddress,
      note = "",
      items,
    } = req.body || {};

    const name = typeof customerName === "string" ? customerName.trim() : "";
    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const address = typeof shippingAddress === "string" ? shippingAddress.trim() : "";
    const normalizedNote = typeof note === "string" ? note.trim() : "";

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập họ tên từ 2 đến 100 ký tự." });
    }
    if (!/^[0-9+\-\s()]{9,15}$/.test(normalizedPhone)) {
      return res.status(400).json({ success: false, message: "Số điện thoại không hợp lệ." });
    }
    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "Email không hợp lệ." });
    }
    if (address.length < 8 || address.length > 255) {
      return res.status(400).json({ success: false, message: "Địa chỉ nhận hàng phải từ 8 đến 255 ký tự." });
    }
    if (normalizedNote.length > 500) {
      return res.status(400).json({ success: false, message: "Ghi chú không được vượt quá 500 ký tự." });
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return res.status(400).json({ success: false, message: "Giỏ hàng phải có từ 1 đến 30 dòng sản phẩm." });
    }

    const quantities = new Map();
    for (const item of items) {
      const productId = String(item?.productId || "");
      const quantity = Number(item?.quantity);
      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({ success: false, message: "Sản phẩm trong giỏ hàng không hợp lệ." });
      }
      if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10) {
        return res.status(400).json({ success: false, message: "Mỗi sản phẩm chỉ được đặt từ 1 đến 10 chiếc." });
      }
      const total = (quantities.get(productId) || 0) + quantity;
      if (total > 10) {
        return res.status(400).json({ success: false, message: "Số lượng mỗi sản phẩm không được vượt quá 10." });
      }
      quantities.set(productId, total);
    }

    session = await mongoose.startSession();
    let createdOrder;

    await session.withTransaction(async () => {
      const orderItems = [];
      let subTotal = 0;

      for (const [productId, quantity] of quantities) {
        const product = await Product.findOne({ _id: productId, isActive: true }).session(session);
        if (!product) throw createError(404, "Một sản phẩm không còn kinh doanh.");
        if (product.stock < quantity) {
          throw createError(409, `Sản phẩm "${product.name}" không đủ số lượng tồn kho.`);
        }

        const updated = await Product.findOneAndUpdate(
          { _id: productId, isActive: true, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { new: true, session, runValidators: true }
        );
        if (!updated) throw createError(409, `Sản phẩm "${product.name}" vừa hết hàng.`);

        const lineTotal = product.sellingPrice * quantity;
        if (!Number.isSafeInteger(lineTotal)) throw createError(400, "Giá trị đơn hàng không hợp lệ.");
        subTotal += lineTotal;
        orderItems.push({
          product: product._id,
          productName: product.name,
          sku: product.sku,
          quantity,
          unitPrice: product.sellingPrice,
          lineTotal,
        });
      }

      if (!Number.isSafeInteger(subTotal)) throw createError(400, "Tổng đơn hàng không hợp lệ.");
      const orderNumber = `MS-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
      const [order] = await StoreOrder.create([{
        orderNumber,
        customerName: name,
        phone: normalizedPhone,
        email: normalizedEmail,
        shippingAddress: address,
        note: normalizedNote,
        items: orderItems,
        subTotal,
        shippingFee: 0,
        totalAmount: subTotal,
        paymentMethod: "cash_on_delivery",
        paymentStatus: "unpaid",
        status: "pending",
      }], { session });
      createdOrder = order;
    });

    return res.status(201).json({
      success: true,
      message: "Đặt hàng thành công. MobiShop sẽ liên hệ xác nhận đơn hàng.",
      data: {
        _id: createdOrder._id,
        orderNumber: createdOrder.orderNumber,
        totalAmount: createdOrder.totalAmount,
        status: createdOrder.status,
      },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("Create store order error:", error);
    return res.status(500).json({ success: false, message: "Không thể tạo đơn hàng lúc này." });
  } finally {
    if (session) await session.endSession();
  }
};

export const getStoreOrders = async (_req, res) => {
  try {
    const orders = await StoreOrder.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.status(200).json({ success: true, total: orders.length, data: orders });
  } catch (error) {
    console.error("Get store orders error:", error);
    return res.status(500).json({ success: false, message: "Không thể tải danh sách đơn hàng." });
  }
};

export const updateStoreOrderStatus = async (req, res) => {
  let session;
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const allowed = ["confirmed", "shipping", "completed", "cancelled"];
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Mã đơn hàng không hợp lệ." });
    }
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Trạng thái đơn hàng không hợp lệ." });
    }

    session = await mongoose.startSession();
    let updatedOrder;
    await session.withTransaction(async () => {
      const order = await StoreOrder.findById(id).session(session);
      if (!order) throw createError(404, "Không tìm thấy đơn hàng.");
      if (["completed", "cancelled"].includes(order.status)) {
        throw createError(409, "Đơn hàng đã kết thúc, không thể thay đổi trạng thái.");
      }
      if (status === "shipping" && order.status !== "confirmed") {
        throw createError(409, "Chỉ có thể giao hàng sau khi xác nhận đơn.");
      }
      if (status === "completed" && order.status !== "shipping") {
        throw createError(409, "Chỉ có thể hoàn tất đơn đang giao.");
      }
      if (status === "cancelled") {
        for (const item of order.items) {
          const restored = await Product.findByIdAndUpdate(
            item.product,
            { $inc: { stock: item.quantity } },
            { new: true, session, runValidators: true }
          );
          if (!restored) throw createError(409, "Không thể hoàn kho cho sản phẩm đã bị xóa.");
        }
      }
      order.status = status;
      if (status === "completed") order.paymentStatus = "paid";
      await order.save({ session });
      updatedOrder = order;
    });
    return res.status(200).json({ success: true, message: "Đã cập nhật trạng thái đơn hàng.", data: updatedOrder });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error("Update store order error:", error);
    return res.status(500).json({ success: false, message: "Không thể cập nhật đơn hàng." });
  } finally {
    if (session) await session.endSession();
  }
};
