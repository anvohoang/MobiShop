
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
      // ĐIỆN THOẠI (10 sản phẩm)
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
        description: "Điện thoại Samsung Galaxy A55 5G, dữ liệu mẫu MobiShop.",
      },
      {
        name: "iPhone 15 128GB",
        sku: "DEMO-IPHONE-15-128",
        brand: "Apple",
        model: "iPhone 15",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 14500000,
        sellingPrice: 16990000,
        stock: 10,
        lowStockThreshold: 3,
        description: "Điện thoại Apple iPhone 15 128GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "iPhone 15 Pro 256GB",
        sku: "DEMO-IPHONE-15-PRO-256",
        brand: "Apple",
        model: "iPhone 15 Pro",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 21500000,
        sellingPrice: 24990000,
        stock: 7,
        lowStockThreshold: 2,
        description: "Điện thoại Apple iPhone 15 Pro 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy S24 FE 256GB",
        sku: "DEMO-SAM-S24FE-256",
        brand: "Samsung",
        model: "Galaxy S24 FE",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 12500000,
        sellingPrice: 14990000,
        stock: 9,
        lowStockThreshold: 3,
        description: "Điện thoại Samsung Galaxy S24 FE 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy S24 Ultra 256GB",
        sku: "DEMO-SAM-S24U-256",
        brand: "Samsung",
        model: "Galaxy S24 Ultra",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 24500000,
        sellingPrice: 28990000,
        stock: 5,
        lowStockThreshold: 2,
        description: "Điện thoại Samsung Galaxy S24 Ultra 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy A35 5G 128GB",
        sku: "DEMO-SAM-A35-128",
        brand: "Samsung",
        model: "Galaxy A35 5G",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 5800000,
        sellingPrice: 6990000,
        stock: 14,
        lowStockThreshold: 4,
        description: "Điện thoại Samsung Galaxy A35 5G 128GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi Redmi Note 14 Pro 5G 256GB",
        sku: "DEMO-XIA-RN14P-256",
        brand: "Xiaomi",
        model: "Redmi Note 14 Pro 5G",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 6800000,
        sellingPrice: 7990000,
        stock: 12,
        lowStockThreshold: 4,
        description: "Điện thoại Xiaomi Redmi Note 14 Pro 5G 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi 14T 256GB",
        sku: "DEMO-XIA-14T-256",
        brand: "Xiaomi",
        model: "Xiaomi 14T",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 11200000,
        sellingPrice: 12990000,
        stock: 8,
        lowStockThreshold: 3,
        description: "Điện thoại Xiaomi 14T 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "OPPO Reno13 F 5G 256GB",
        sku: "DEMO-OPPO-R13F-256",
        brand: "OPPO",
        model: "Reno13 F 5G",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 7600000,
        sellingPrice: 8990000,
        stock: 11,
        lowStockThreshold: 4,
        description: "Điện thoại OPPO Reno13 F 5G 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "vivo V50 5G 256GB",
        sku: "DEMO-VIVO-V50-256",
        brand: "vivo",
        model: "V50 5G",
        category: "phone",
        categoryName: "Điện thoại",
        costPrice: 10500000,
        sellingPrice: 11990000,
        stock: 6,
        lowStockThreshold: 2,
        description: "Điện thoại vivo V50 5G 256GB, dữ liệu mẫu MobiShop.",
      },

      // MÁY TÍNH BẢNG (10 sản phẩm)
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
        description: "Máy tính bảng Apple iPad Gen 10 64GB Wi-Fi, dữ liệu mẫu MobiShop.",
      },
      {
        name: "iPad Air 11 inch M2 128GB",
        sku: "DEMO-IPAD-AIR-M2-128",
        brand: "Apple",
        model: "iPad Air 11 inch M2",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 14500000,
        sellingPrice: 16990000,
        stock: 6,
        lowStockThreshold: 2,
        description: "Máy tính bảng Apple iPad Air 11 inch M2 128GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "iPad mini A17 Pro 128GB",
        sku: "DEMO-IPAD-MINI-A17-128",
        brand: "Apple",
        model: "iPad mini A17 Pro",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 12500000,
        sellingPrice: 14990000,
        stock: 5,
        lowStockThreshold: 2,
        description: "Máy tính bảng Apple iPad mini A17 Pro 128GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Tab S9 FE 128GB",
        sku: "DEMO-SAM-TABS9FE-128",
        brand: "Samsung",
        model: "Galaxy Tab S9 FE",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 8500000,
        sellingPrice: 9990000,
        stock: 7,
        lowStockThreshold: 2,
        description: "Máy tính bảng Samsung Galaxy Tab S9 FE 128GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Tab S10 Plus 256GB",
        sku: "DEMO-SAM-TABS10P-256",
        brand: "Samsung",
        model: "Galaxy Tab S10 Plus",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 19500000,
        sellingPrice: 22990000,
        stock: 4,
        lowStockThreshold: 2,
        description: "Máy tính bảng Samsung Galaxy Tab S10 Plus 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi Redmi Pad Pro 256GB",
        sku: "DEMO-XIA-REDMIPADPRO-256",
        brand: "Xiaomi",
        model: "Redmi Pad Pro",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 6200000,
        sellingPrice: 7490000,
        stock: 10,
        lowStockThreshold: 3,
        description: "Máy tính bảng Xiaomi Redmi Pad Pro 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi Pad 7 128GB",
        sku: "DEMO-XIA-PAD7-128",
        brand: "Xiaomi",
        model: "Xiaomi Pad 7",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 7900000,
        sellingPrice: 9490000,
        stock: 8,
        lowStockThreshold: 3,
        description: "Máy tính bảng Xiaomi Pad 7 128GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Lenovo Tab P12 256GB",
        sku: "DEMO-LENOVO-P12-256",
        brand: "Lenovo",
        model: "Tab P12",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 7600000,
        sellingPrice: 8990000,
        stock: 6,
        lowStockThreshold: 2,
        description: "Máy tính bảng Lenovo Tab P12 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Huawei MatePad 11.5 S 256GB",
        sku: "DEMO-HUA-MATEPAD115S-256",
        brand: "Huawei",
        model: "MatePad 11.5 S",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 8200000,
        sellingPrice: 9990000,
        stock: 5,
        lowStockThreshold: 2,
        description: "Máy tính bảng Huawei MatePad 11.5 S 256GB, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Tab A9 Plus 128GB",
        sku: "DEMO-SAM-TABA9P-128",
        brand: "Samsung",
        model: "Galaxy Tab A9 Plus",
        category: "tablet",
        categoryName: "Máy tính bảng",
        costPrice: 4200000,
        sellingPrice: 5290000,
        stock: 12,
        lowStockThreshold: 4,
        description: "Máy tính bảng Samsung Galaxy Tab A9 Plus 128GB, dữ liệu mẫu MobiShop.",
      },

      // PHỤ KIỆN (10 sản phẩm)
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
        description: "Tai nghe Bluetooth Samsung Galaxy Buds FE, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Apple AirPods 4",
        sku: "DEMO-APPLE-AIRPODS4",
        brand: "Apple",
        model: "AirPods 4",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 2850000,
        sellingPrice: 3490000,
        stock: 12,
        lowStockThreshold: 4,
        description: "Tai nghe không dây Apple AirPods 4, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Apple AirPods Pro 2 USB-C",
        sku: "DEMO-APPLE-AIRPODSPRO2",
        brand: "Apple",
        model: "AirPods Pro 2 USB-C",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 4500000,
        sellingPrice: 5290000,
        stock: 8,
        lowStockThreshold: 3,
        description: "Tai nghe chống ồn Apple AirPods Pro 2 USB-C, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Buds3",
        sku: "DEMO-SAM-BUDS3",
        brand: "Samsung",
        model: "Galaxy Buds3",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 2200000,
        sellingPrice: 2690000,
        stock: 10,
        lowStockThreshold: 3,
        description: "Tai nghe không dây Samsung Galaxy Buds3, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Buds3 Pro",
        sku: "DEMO-SAM-BUDS3PRO",
        brand: "Samsung",
        model: "Galaxy Buds3 Pro",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 3900000,
        sellingPrice: 4590000,
        stock: 7,
        lowStockThreshold: 2,
        description: "Tai nghe Samsung Galaxy Buds3 Pro, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi Redmi Buds 5",
        sku: "DEMO-XIA-REDBUDS5",
        brand: "Xiaomi",
        model: "Redmi Buds 5",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 650000,
        sellingPrice: 890000,
        stock: 18,
        lowStockThreshold: 5,
        description: "Tai nghe Bluetooth Xiaomi Redmi Buds 5, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Anker Soundcore Q20i",
        sku: "DEMO-ANKER-Q20I",
        brand: "Anker",
        model: "Soundcore Q20i",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 950000,
        sellingPrice: 1290000,
        stock: 10,
        lowStockThreshold: 3,
        description: "Tai nghe chụp tai Anker Soundcore Q20i, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung củ sạc nhanh 25W USB-C",
        sku: "DEMO-SAM-CHARGER25W",
        brand: "Samsung",
        model: "USB-C 25W",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 280000,
        sellingPrice: 390000,
        stock: 25,
        lowStockThreshold: 8,
        description: "Củ sạc nhanh Samsung USB-C công suất 25W, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Anker Nano Charger 30W",
        sku: "DEMO-ANKER-NANO30W",
        brand: "Anker",
        model: "Nano 30W",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 420000,
        sellingPrice: 590000,
        stock: 16,
        lowStockThreshold: 5,
        description: "Củ sạc Anker Nano công suất 30W, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Cáp Baseus USB-C to USB-C 100W",
        sku: "DEMO-BASEUS-CABLE100W",
        brand: "Baseus",
        model: "USB-C to USB-C 100W",
        category: "accessory",
        categoryName: "Phụ kiện",
        costPrice: 150000,
        sellingPrice: 250000,
        stock: 30,
        lowStockThreshold: 10,
        description: "Cáp sạc Baseus USB-C to USB-C công suất 100W, dữ liệu mẫu MobiShop.",
      },

      // ĐỒNG HỒ THÔNG MINH (10 sản phẩm)
      {
        name: "Apple Watch SE 2 40mm GPS",
        sku: "DEMO-APPLE-WATCHSE2-40",
        brand: "Apple",
        model: "Watch SE 2 40mm GPS",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 5200000,
        sellingPrice: 6290000,
        stock: 6,
        lowStockThreshold: 2,
        description: "Đồng hồ thông minh Apple Watch SE 2 40mm GPS, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Apple Watch Series 10 42mm",
        sku: "DEMO-APPLE-WATCH10-42",
        brand: "Apple",
        model: "Watch Series 10 42mm",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 9300000,
        sellingPrice: 10990000,
        stock: 5,
        lowStockThreshold: 2,
        description: "Đồng hồ thông minh Apple Watch Series 10 42mm, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Apple Watch Ultra 2 49mm",
        sku: "DEMO-APPLE-ULTRA2-49",
        brand: "Apple",
        model: "Watch Ultra 2 49mm",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 18500000,
        sellingPrice: 21990000,
        stock: 3,
        lowStockThreshold: 1,
        description: "Đồng hồ thông minh Apple Watch Ultra 2 49mm, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Watch7 40mm",
        sku: "DEMO-SAM-WATCH7-40",
        brand: "Samsung",
        model: "Galaxy Watch7 40mm",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 4700000,
        sellingPrice: 5690000,
        stock: 8,
        lowStockThreshold: 3,
        description: "Đồng hồ thông minh Samsung Galaxy Watch7 40mm, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Samsung Galaxy Watch Ultra",
        sku: "DEMO-SAM-WATCHULTRA",
        brand: "Samsung",
        model: "Galaxy Watch Ultra",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 10500000,
        sellingPrice: 12490000,
        stock: 4,
        lowStockThreshold: 2,
        description: "Đồng hồ thông minh Samsung Galaxy Watch Ultra, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi Redmi Watch 5 Lite",
        sku: "DEMO-XIA-REDMIWATCH5L",
        brand: "Xiaomi",
        model: "Redmi Watch 5 Lite",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 650000,
        sellingPrice: 890000,
        stock: 15,
        lowStockThreshold: 5,
        description: "Đồng hồ thông minh Xiaomi Redmi Watch 5 Lite, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Xiaomi Watch S4",
        sku: "DEMO-XIA-WATCHS4",
        brand: "Xiaomi",
        model: "Watch S4",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 2300000,
        sellingPrice: 2790000,
        stock: 9,
        lowStockThreshold: 3,
        description: "Đồng hồ thông minh Xiaomi Watch S4, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Huawei Watch Fit 3",
        sku: "DEMO-HUA-WATCHFIT3",
        brand: "Huawei",
        model: "Watch Fit 3",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 1800000,
        sellingPrice: 2290000,
        stock: 10,
        lowStockThreshold: 3,
        description: "Đồng hồ thông minh Huawei Watch Fit 3, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Huawei Watch GT 5 46mm",
        sku: "DEMO-HUA-WATCHGT5-46",
        brand: "Huawei",
        model: "Watch GT 5 46mm",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 4200000,
        sellingPrice: 4990000,
        stock: 6,
        lowStockThreshold: 2,
        description: "Đồng hồ thông minh Huawei Watch GT 5 46mm, dữ liệu mẫu MobiShop.",
      },
      {
        name: "Garmin Forerunner 165",
        sku: "DEMO-GARMIN-FR165",
        brand: "Garmin",
        model: "Forerunner 165",
        category: "smartwatch",
        categoryName: "Đồng hồ thông minh",
        costPrice: 5200000,
        sellingPrice: 6290000,
        stock: 4,
        lowStockThreshold: 2,
        description: "Đồng hồ thể thao thông minh Garmin Forerunner 165, dữ liệu mẫu MobiShop.",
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
