
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";

import {
  createAccessToken,
  createRefreshToken,
  hashToken,
} from "../utils/tokenUtils.js";

// Tên cookie lưu Refresh Token
const REFRESH_COOKIE_NAME = "mobishop_refresh_token";

// Cấu hình cookie
const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/auth",
});

// Gửi Refresh Token vào cookie
const setRefreshCookie = (res, token) => {
  const decoded = jwt.decode(token);

  const maxAge = decoded?.exp
    ? Math.max(decoded.exp * 1000 - Date.now(), 0)
    : 7 * 24 * 60 * 60 * 1000;

  res.cookie(REFRESH_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge,
  });
};

// Xóa cookie Refresh Token
const clearRefreshCookie = (res) => {
  res.clearCookie(
    REFRESH_COOKIE_NAME,
    getCookieOptions()
  );
};

// Thông tin User được phép trả về Frontend
const getPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
});

// 1. ĐĂNG KÝ TÀI KHOẢN
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Kiểm tra dữ liệu bắt buộc
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // Kiểm tra độ dài mật khẩu
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // Kiểm tra email đã tồn tại
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Người đăng ký chỉ được tạo tài khoản Staff
    // Không nhận role từ req.body
    const user = await User.create({
      name,
      email,
      password,
      role: "staff",
    });

    return res.status(201).json({
      success: true,
      message: "Account registered successfully",
      data: getPublicUser(user),
    });
  } catch (error) {
    console.error("Register error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 2. ĐĂNG NHẬP
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Lấy cả password để kiểm tra
    const user = await User.findOne({
      email: String(email).trim().toLowerCase(),
    }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // So sánh mật khẩu
    const isPasswordValid =
      await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Cập nhật lần đăng nhập cuối
    user.lastLoginAt = new Date();
    await user.save();

    // Tạo JWT
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    // Giải mã thời gian hết hạn
    const decoded = jwt.decode(refreshToken);

    if (!decoded?.exp) {
      throw new Error("Cannot determine refresh token expiration");
    }

    // Chỉ lưu bản băm Refresh Token trong MongoDB
    await RefreshToken.create({
      user: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(decoded.exp * 1000),
    });

    // Gửi Refresh Token qua cookie HttpOnly
    setRefreshCookie(res, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      data: getPublicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 3. LÀM MỚI ACCESS TOKEN
export const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // Kiểm tra chữ ký và thời hạn JWT
    let decoded;

    try {
      decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );
    } catch {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    // Thu hồi Refresh Token cũ bằng thao tác nguyên tử
    const oldToken = await RefreshToken.findOneAndUpdate(
      {
        user: decoded.sub,
        tokenHash: hashToken(refreshToken),
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: { revokedAt: new Date() },
      },
      { new: true }
    );

    if (!oldToken) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Refresh token has been revoked or expired",
      });
    }

    const user = await User.findById(decoded.sub);

    if (!user || !user.isActive) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "User account is unavailable",
      });
    }

    // Cấp cặp token mới
    const newAccessToken = createAccessToken(user);
    const newRefreshToken = createRefreshToken(user);

    const newDecoded = jwt.decode(newRefreshToken);

    await RefreshToken.create({
      user: user._id,
      tokenHash: hashToken(newRefreshToken),
      expiresAt: new Date(newDecoded.exp * 1000),
    });

    setRefreshCookie(res, newRefreshToken);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken: newAccessToken,
      data: getPublicUser(user),
    });
  } catch (error) {
    console.error("Refresh token error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 4. ĐĂNG XUẤT
export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (refreshToken) {
      // Thu hồi phiên đăng nhập hiện tại
      await RefreshToken.findOneAndUpdate(
        {
          tokenHash: hashToken(refreshToken),
          revokedAt: null,
        },
        {
          $set: { revokedAt: new Date() },
        }
      );
    }

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// 5. LẤY THÔNG TIN TÀI KHOẢN ĐANG ĐĂNG NHẬP
export const getMe = async (req, res) => {
  try {
    const user = req.user;

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
