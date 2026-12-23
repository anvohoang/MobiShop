
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import categoryRoutes from "./routes/categoryRoutes.js";
import storeRoutes from "./routes/storeRoutes.js";

// Import các nhóm API
import productRoutes from "./routes/productRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import saleRoutes from "./routes/saleRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

const app = express();

// 1. Thiết lập bảo mật HTTP
app.use(helmet());

// 2. Cho phép Frontend gọi Backend
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// 3. Đọc dữ liệu JSON
app.use(express.json());

// 4. Đọc cookie
app.use(cookieParser());

// 5. API kiểm tra trạng thái máy chủ
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MobiShop API is running",
    timestamp: new Date().toISOString(),
  });
});

// API đọc công khai cho cửa hàng trực tuyến
app.use("/api/store", storeRoutes);

// 6. API quản lý sản phẩm
app.use("/api/products", productRoutes);

// API quản lý danh mục sản phẩm
app.use("/api/categories", categoryRoutes);

// 7. API quản lý khách hàng
app.use("/api/customers", customerRoutes);

// 8. API quản lý nhà cung cấp
app.use("/api/suppliers", supplierRoutes);

// 9. API xác thực tài khoản
app.use("/api/auth", authRoutes);

// 10. API bán hàng và hóa đơn
app.use("/api/sales", saleRoutes);

// API upload ảnh sản phẩm lên Cloudinary
app.use("/api/uploads", uploadRoutes);

// 11. Xử lý API không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found",
  });
});

export default app;
