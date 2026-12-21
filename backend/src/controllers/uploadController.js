import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

// Upload ảnh sản phẩm
export const uploadProductImage = async (req, res) => {
  let uploadedPublicId = null;

  try {
    const { id } = req.params;

    // Kiểm tra ID sản phẩm
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Kiểm tra file ảnh
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload",
      });
    }

    // Kiểm tra cấu hình Cloudinary
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Cloudinary is not configured",
      });
    }

    // Tìm sản phẩm
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Chuyển ảnh thành Base64 Data URI
    const base64Image =
      `data:${req.file.mimetype};base64,` +
      req.file.buffer.toString("base64");

    // Upload lên Cloudinary
    const uploadResult = await cloudinary.uploader.upload(
      base64Image,
      {
        folder: "mobishop/products",
        resource_type: "image",
      }
    );

    uploadedPublicId = uploadResult.public_id;

    // Lưu URL ảnh vào sản phẩm
    product.imageUrl = uploadResult.secure_url;

    await product.save();

    await product.populate("categoryRef", "name");

    return res.status(200).json({
      success: true,
      message: "Product image uploaded successfully",
      data: {
        product,
        image: {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          format: uploadResult.format,
          bytes: uploadResult.bytes,
        },
      },
    });

  } catch (error) {
    console.error("Upload product image error:", error.message);

    // Xóa ảnh trên Cloudinary nếu upload thành công
    // nhưng lưu thông tin sản phẩm thất bại
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId);
      } catch (cleanupError) {
        console.error(
          "Cloudinary cleanup error:",
          cleanupError.message
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to upload product image",
    });
  }
};