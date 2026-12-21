import multer from "multer";

// Chỉ chấp nhận các định dạng ảnh
const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Lưu file tạm trong bộ nhớ
const storage = multer.memoryStorage();

// Kiểm tra loại file
const fileFilter = (req, file, callback) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return callback(
      new Error("Only JPEG, PNG and WebP images are allowed")
    );
  }

  callback(null, true);
};

// Cấu hình Multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Tối đa 5 MB
  },
});

// Middleware nhận một ảnh có tên trường là image
export const uploadSingleImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      const statusCode =
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

      return res.status(statusCode).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Image size cannot exceed 5 MB"
            : error.message,
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  });
};