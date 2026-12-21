
import express from "express";
import cors from "cors";
import helmet from "helmet";

import productRoutes from "./routes/productRoutes.js";

const app = express();

// Thiết lập bảo mật HTTP
app.use(helmet());

// Cho phép Frontend gọi Backend
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Đọc dữ liệu JSON từ request
app.use(express.json());

// API kiểm tra trạng thái máy chủ
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MobiShop API is running",
    timestamp: new Date().toISOString(),
  });
});

// Kết nối nhóm API sản phẩm
app.use("/api/products", productRoutes);

// Xử lý API không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found",
  });
});

export default app;
