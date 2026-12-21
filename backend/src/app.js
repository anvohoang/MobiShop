
import express from "express";
import cors from "cors";
import helmet from "helmet";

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

// 3. Cho phép đọc dữ liệu JSON
app.use(express.json());

// 4. API kiểm tra trạng thái máy chủ
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MobiShop API is running",
    timestamp: new Date().toISOString(),
  });
});

// 5. Xử lý API không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found",
  });
});

export default app;
