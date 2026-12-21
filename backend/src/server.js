
import "dotenv/config";
import app from "./app.js";

// Lấy PORT từ biến môi trường
const PORT = process.env.PORT || 5000;

// Khởi chạy máy chủ
app.listen(PORT, () => {
  console.log(
    `MobiShop API running at http://localhost:${PORT}`
  );
});
