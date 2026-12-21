
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";

// Kiểm tra JWT Secret
const getSecret = (key) => {
  const secret = process.env[key];

  if (!secret) {
    throw new Error(`${key} is not configured`);
  }

  return secret;
};

// 1. Tạo Access Token
export const createAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getSecret("JWT_ACCESS_SECRET"),
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    }
  );
};

// 2. Tạo Refresh Token
export const createRefreshToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
    },
    getSecret("JWT_REFRESH_SECRET"),
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    }
  );
};

// 3. Mã hóa Refresh Token để lưu trong database
export const hashToken = (token) => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};
