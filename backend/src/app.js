
import express from "express";
import cors from "cors";
import helmet from "helmet";

// Import các nhóm API
import productRoutes from "./routes/productRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";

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

// 3. Cho phép đọc dữ liệu JSON từ request
app.use(express.json());

// 4. API kiểm tra trạng thái máy chủ
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MobiShop API is running",
    timestamp: new Date().toISOString(),
  });
});

// 5. Kết nối API quản lý sản phẩm
app.use("/api/products", productRoutes);

// 6. Kết nối API quản lý khách hàng
app.use("/api/customers", customerRoutes);

// 7. Kết nối API quản lý nhà cung cấp
app.use("/api/suppliers", supplierRoutes);

// 8. Xử lý API không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found",
  });
});

export default app;
