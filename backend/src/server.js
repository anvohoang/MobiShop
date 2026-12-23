
import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = process.env.PORT || 5000;

// Khởi động ứng dụng
const startServer = async () => {
  try {
    // Kết nối MongoDB trước
    await connectDB();

    // Chỉ chạy Express khi DB kết nối thành công
    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `MobiShop API running at http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Cannot start MobiShop server.");
    process.exit(1);
  }
};

startServer();
