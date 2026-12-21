
import "dotenv/config";
import mongoose from "mongoose";

import User from "../src/models/User.js";

const createAdmin = async () => {
  try {
    const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } =
      process.env;

    // Kiểm tra cấu hình
    if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Missing required environment variables");
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error("Admin password must have at least 12 characters");
    }

    // Kết nối MongoDB
    await mongoose.connect(MONGODB_URI);

    const email = ADMIN_EMAIL.trim().toLowerCase();

    // Kiểm tra tài khoản đã tồn tại
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("Admin account already exists:", email);
        return;
      }

      throw new Error(
        "This email already belongs to a non-admin account"
      );
    }

    // Tạo tài khoản Admin
    const admin = await User.create({
      name: ADMIN_NAME,
      email,
      password: ADMIN_PASSWORD,
      role: "admin",
      isActive: true,
    });

    console.log("Admin account created successfully!");
    console.log("Admin ID:", admin._id.toString());
    console.log("Admin email:", admin.email);
    console.log("Admin role:", admin.role);
  } catch (error) {
    console.error("Create Admin error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
