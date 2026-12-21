import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    // Tên danh mục
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
      maxlength: 80,
    },

    // Mô tả danh mục
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    // Trạng thái hoạt động
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Chỉ mục hỗ trợ tìm kiếm
categorySchema.index({ name: "text", description: "text" });
categorySchema.index({ isActive: 1 });

const Category = mongoose.model("Category", categorySchema);

export default Category;