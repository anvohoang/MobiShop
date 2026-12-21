
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../src/config/database.js";

import Category from "../src/models/Category.js";
import Supplier from "../src/models/Supplier.js";
import Customer from "../src/models/Customer.js";
import Product from "../src/models/Product.js";

// Tạo hoặc lấy dữ liệu đã tồn tại.
// $setOnInsert giúp không ghi đè dữ liệu cũ khi chạy lại.
const upsertSeedData = async (Model, filter, data) => {
  return Model.findOneAndUpdate(
    filter,
    { $setOnInsert: data },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
};

const seedData = async () => {
  try {
    // 1. Kết nối MongoDB
    await connectDB();

    console.log("Starting MobiShop seed data...");

    // 2. Tạo danh mục mẫu
    const categoryDefinitions = [
      {
        name: "Điện thoại",
        description: "Các dòng điện thoại di động",
        isActive: true,
      },
      {
        name: "Máy tính bảng",
        description: "Các dòng máy tính bảng",
        isActive: true,
      },
      {
        name: "Phụ kiện",
        description: "Phụ kiện điện thoại và thiết bị di động",
        isActive: true,
      },
      {
        name: "Đồng hồ thông minh",
        description: "Các dòng đồng hồ thông minh",
        isActive: true,
      },
    ];

    const categories = {};

    for (const data of categoryDefinitions) {
      categories[data.name] = await upsertSeedData(
        Category,
        { name: data.name },
        data
      );
    }

    console.log("Categories: completed");

    // 3. Tạo nhà cung cấp mẫu
    const supplier = await upsertSeedData(
      Supplier,
      { code: "SUP-DEMO-001" },
      {
        name: "Công ty Thiết bị Di động Demo",
        code: "SUP-DEMO-001",
        contactPerson: "Nguyen Van B",
        phone: "0900000101",
        email: "supplier.demo@mobishop.test",
        address: "TP. Ho Chi Minh",
        description: "Nhà cung cấp dữ liệu mẫu",
        isActive: true,
      }
    );

    console.log("Supplier: completed");

    // 4. Tạo khách hàng mẫu
    const customerDefinitions = [
      {
        name: "Nguyen Van Demo",
        phone: "0900000201",
        email: "customer.demo1@mobishop.test",
        address: "TP. Ho Chi Minh",
        notes: "Khach hang du lieu mau",
        isActive: true,
      },
      {
        name: "Tran Thi Demo",
        phone: "0900000202",
        email: "customer.demo2@mobishop.test",
        address: "Binh Duong",
        notes: "Khach hang du lieu mau",
        isActive: true,
      },
    ];

    for (const data of customerDefinitions) {
      await upsertSeedData(
        Customer,
        { phone: data.phone },
        data
      );
    }

    console.log("Customers: completed");

    // 5. Tạo sản phẩm mẫu
    const productDefinitions = [
      {
        name: "Samsung Galaxy A55 5G 128GB",
        sku: "DEMO-SAM-A55-128",
        brand: "Samsung",
        model: "Galaxy A55 5G",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 7000000,
        sellingPrice: 8500000,
        stock: 15,
        lowStockThreshold: 5,
        description: "Dien thoai Samsung Galaxy A55 5G",
      },
      {
        name: "iPad Gen 10 64GB Wi-Fi",
        sku: "DEMO-IPAD10-64",
        brand: "Apple",
        model: "iPad Gen 10",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 8500000,
        sellingPrice: 9990000,
        stock: 8,
        lowStockThreshold: 3,
        description: "May tinh bang Apple iPad Gen 10",
      },
      {
        name: "Samsung Galaxy Buds FE",
        sku: "DEMO-BUDS-FE",
        brand: "Samsung",
        model: "Galaxy Buds FE",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 900000,
        sellingPrice: 1490000,
        stock: 20,
        lowStockThreshold: 5,
        description: "Tai nghe Bluetooth Samsung Galaxy Buds FE",
      },
    ];

    for (const data of productDefinitions) {
      const productData = {
        name: data.name,
        sku: data.sku,
        brand: data.brand,
        model: data.model,
        category: data.category,
        categoryRef: categories[data.categoryName]._id,
        costPrice: data.costPrice,
        sellingPrice: data.sellingPrice,
        stock: data.stock,
        lowStockThreshold: data.lowStockThreshold,
        supplier: supplier._id,
        description: data.description,
        imageUrl: "",
        isActive: true,
      };

      await upsertSeedData(
        Product,
        { sku: data.sku },
        productData
      );
    }

    console.log("Products: completed");

    console.log("--------------------------------");
    console.log("MobiShop seed data completed!");
    console.log("Categories:", categoryDefinitions.length);
    console.log("Suppliers: 1");
    console.log("Customers:", customerDefinitions.length);
    console.log("Products:", productDefinitions.length);
    console.log("--------------------------------");

  } finally {
    // Đóng kết nối sau khi hoàn thành
    await mongoose.disconnect();
  }
};

seedData().catch((error) => {
  console.error("Seed data failed:", error.message);
  process.exitCode = 1;
});
