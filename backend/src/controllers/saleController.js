import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";

// Tạo lỗi có mã HTTP
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. TẠO HÓA ĐƠN BÁN HÀNG
export const createSale = async (req, res) => {
  let session;

  try {
    const {
      customerId,
      items,
      paymentMethod = "cash",
      discountAmount = 0,
      notes = "",
    } = req.body;

    // Kiểm tra nhân viên đăng nhập
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Kiểm tra danh sách sản phẩm
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Sale must contain at least one product",
      });
    }

    // Kiểm tra phương thức thanh toán
    const allowedMethods = [
      "cash",
      "bank_transfer",
      "card",
      "e_wallet",
    ];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Kiểm tra tiền giảm giá
    const discount = Number(discountAmount);

    if (
      !Number.isSafeInteger(discount) ||
      discount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount amount",
      });
    }

    // Gom những dòng sản phẩm trùng ID
    const quantityMap = new Map();

    for (const item of items) {
      const productId = String(item.productId || "");
      const quantity = Number(item.quantity);

      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Product quantity must be a positive integer",
        });
      }

      const previousQuantity =
        quantityMap.get(productId) || 0;

      const newQuantity = previousQuantity + quantity;

      if (!Number.isSafeInteger(newQuantity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid total product quantity",
        });
      }

      quantityMap.set(productId, newQuantity);
    }

    // Tạo MongoDB Transaction
    session = await mongoose.startSession();

    let createdSale;

    await session.withTransaction(async () => {
      // Kiểm tra khách hàng nếu có
      if (customerId) {
        if (!mongoose.isValidObjectId(customerId)) {
          throw createError(400, "Invalid customer ID");
        }

        const customer = await Customer.findById(customerId)
          .session(session);

        if (!customer || !customer.isActive) {
          throw createError(
            404,
            "Customer not found or inactive"
          );
        }
      }

      const saleItems = [];
      let subTotal = 0;

      // Xử lý từng sản phẩm
      for (const [productId, quantity] of quantityMap) {
        const product = await Product.findById(productId)
          .session(session);

        if (!product || !product.isActive) {
          throw createError(
            404,
            "Product not found or inactive"
          );
        }

        if (product.stock < quantity) {
          throw createError(
            409,
            `Insufficient stock for ${product.name}`
          );
        }

        // Trừ kho bằng điều kiện stock >= quantity
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );

        if (!updatedProduct) {
          throw createError(
            409,
            `Insufficient stock for ${product.name}`
          );
        }

        const unitPrice = product.sellingPrice;
        const unitCost = product.costPrice;
        const lineTotal = unitPrice * quantity;

        if (!Number.isSafeInteger(lineTotal)) {
          throw createError(400, "Invalid product total");
        }

        subTotal += lineTotal;

        saleItems.push({
          product: product._id,
          productName: product.name,
          sku: product.sku,
          quantity,
          unitPrice,
          unitCost,
          lineTotal,
        });
      }

      if (!Number.isSafeInteger(subTotal)) {
        throw createError(400, "Invalid subtotal");
      }

      if (discount > subTotal) {
        throw createError(
          400,
          "Discount cannot exceed subtotal"
        );
      }

      const totalAmount = subTotal - discount;

      // Backend tự tạo mã hóa đơn
      const invoiceNumber =
        `INV-${Date.now()}-${randomBytes(3)
          .toString("hex")
          .toUpperCase()}`;

      // Lưu hóa đơn trong cùng Transaction với việc trừ kho
      const sales = await Sale.create(
        [
          {
            invoiceNumber,
            customer: customerId || null,
            cashier: req.user._id,
            items: saleItems,
            subTotal,
            discountAmount: discount,
            totalAmount,
            paymentMethod,
            paymentStatus: "paid",
            status: "completed",
            notes,
          },
        ],
        { session }
      );

      createdSale = sales[0];
    });

    // Trả kết quả sau khi Transaction hoàn tất
    return res.status(201).json({
      success: true,
      message: "Sale created successfully",
      data: createdSale,
    });

  } catch (error) {
    console.error("Create sale error:", error.message);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Invoice number already exists",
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
      message: "Failed to create sale",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// 2. LẤY DANH SÁCH HÓA ĐƠN
export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("customer", "name phone")
      .populate("cashier", "name email")
      .populate("cancelledBy", "name email");

    return res.status(200).json({
      success: true,
      total: sales.length,
      data: sales,
    });

  } catch (error) {
    console.error("Get sales error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve sales",
    });
  }
};

// 3. XEM CHI TIẾT HÓA ĐƠN
export const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sale ID",
      });
    }

    const sale = await Sale.findById(id)
      .populate("customer", "name phone email")
      .populate("cashier", "name email")
      .populate("cancelledBy", "name email")
      .populate("items.product", "name sku");

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Sale not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: sale,
    });

  } catch (error) {
    console.error("Get sale error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve sale",
    });
  }
};

// 4. HỦY HÓA ĐƠN VÀ HOÀN TRẢ TỒN KHO
export const cancelSale = async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const { cancellationReason } = req.body || {};

    // Kiểm tra ID hóa đơn
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sale ID",
      });
    }

    // Kiểm tra người thực hiện
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Bắt buộc nhập lý do hủy
    if (
      typeof cancellationReason !== "string" ||
      !cancellationReason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Cancellation reason is required",
      });
    }

    const reason = cancellationReason.trim();

    if (reason.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Cancellation reason cannot exceed 500 characters",
      });
    }

    // Bắt đầu Transaction
    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      // Tìm hóa đơn trong Transaction
      const sale = await Sale.findById(id).session(session);

      if (!sale) {
        throw createError(404, "Sale not found");
      }

      // Không cho phép hủy hóa đơn đã hủy
      if (sale.status !== "completed") {
        throw createError(
          409,
          "This sale has already been cancelled"
        );
      }

      // Gom số lượng cần hoàn trả theo từng sản phẩm
      const restoreMap = new Map();

      for (const item of sale.items) {
        const productId = String(item.product || "");
        const quantity = Number(item.quantity);

        if (!mongoose.isValidObjectId(productId)) {
          throw createError(
            409,
            "Invalid product reference in sale"
          );
        }

        if (
          !Number.isSafeInteger(quantity) ||
          quantity <= 0
        ) {
          throw createError(
            409,
            "Invalid product quantity in sale"
          );
        }

        const previousQuantity =
          restoreMap.get(productId) || 0;

        const newQuantity = previousQuantity + quantity;

        if (!Number.isSafeInteger(newQuantity)) {
          throw createError(
            409,
            "Invalid total quantity to restore"
          );
        }

        restoreMap.set(productId, newQuantity);
      }

      // Đổi trạng thái hóa đơn trước.
      // Điều kiện status: completed giúp ngăn hủy lặp.
      // Nếu các bước sau thất bại, Transaction sẽ rollback.
      const cancelledSale = await Sale.findOneAndUpdate(
        {
          _id: id,
          status: "completed",
        },
        {
          $set: {
            status: "cancelled",
            cancelledAt: new Date(),
            cancelledBy: req.user._id,
            cancellationReason: reason,
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!cancelledSale) {
        throw createError(
          409,
          "Sale has already been cancelled"
        );
      }

      // Hoàn trả số lượng sản phẩm vào kho
      for (const [productId, quantity] of restoreMap) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
          },
          {
            $inc: {
              stock: quantity,
            },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );

        // Nếu sản phẩm đã bị xóa, không thể hoàn kho.
        // Ném lỗi để rollback cả việc đổi trạng thái hóa đơn.
        if (!updatedProduct) {
          throw createError(
            409,
            `Cannot restore stock because product ${productId} does not exist`
          );
        }

        if (!Number.isSafeInteger(updatedProduct.stock)) {
          throw createError(
            409,
            `Invalid stock quantity for product ${productId}`
          );
        }
      }
    });

    // Lấy hóa đơn sau khi Transaction đã hoàn tất
    const updatedSale = await Sale.findById(id)
      .populate("customer", "name phone email")
      .populate("cashier", "name email")
      .populate("cancelledBy", "name email")
      .populate("items.product", "name sku");

    return res.status(200).json({
      success: true,
      message: "Sale cancelled and stock restored successfully",
      data: updatedSale,
    });

  } catch (error) {
    console.error("Cancel sale error:", error.message);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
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
      message: "Failed to cancel sale",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};