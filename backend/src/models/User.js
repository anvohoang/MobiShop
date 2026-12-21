
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Họ tên nhân viên
    name: {
      type: String,
      required: [true, "User name is required"],
      trim: true,
      maxlength: 120,
    },

    // Email đăng nhập
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Invalid email address",
      ],
    },

    // Mật khẩu
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },

    // Vai trò tài khoản
    role: {
      type: String,
      enum: ["admin", "staff"],
      default: "staff",
    },

    // Trạng thái tài khoản
    isActive: {
      type: Boolean,
      default: true,
    },

    // Thời điểm đăng nhập gần nhất
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,

    // Không trả mật khẩu khi chuyển document thành JSON
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

// Tự động mã hóa mật khẩu trước khi lưu
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// Hàm kiểm tra mật khẩu đăng nhập
userSchema.methods.comparePassword = async function (
  candidatePassword
) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Tạo User Model
const User = mongoose.model("User", userSchema);

export default User;
