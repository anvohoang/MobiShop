
import mongoose from "mongoose";

// Hàm kết nối MongoDB
const connectDB = async () => {
  try {
    // Kiểm tra biến môi trường
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    // Kết nối đến MongoDB Atlas
    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );

    console.log(
      `MongoDB connected successfully: ${connection.connection.host}`
    );

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default connectDB;
