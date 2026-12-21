
import mongoose from "mongoose";

const refreshTokenSchema = new mongoose.Schema(
  {
    // Tài khoản sở hữu phiên đăng nhập
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Bản băm SHA-256 của Refresh Token
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },

    // Thời điểm hết hạn
    expiresAt: {
      type: Date,
      required: true,
    },

    // Thời điểm thu hồi token
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Tự động xóa token đã hết hạn
refreshTokenSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Tạo RefreshToken Model
const RefreshToken = mongoose.model(
  "RefreshToken",
  refreshTokenSchema
);

export default RefreshToken;
