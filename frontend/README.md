
# MobiShop - Frontend

Giao diện người dùng của hệ thống quản lý cửa hàng thiết bị di động MobiShop.

## 1. Công nghệ sử dụng

- Next.js App Router
- React và TypeScript
- Tailwind CSS
- Lucide React
- REST API kết nối với backend ExpressJS
- JWT Authentication

## 2. Yêu cầu môi trường

- Node.js
- npm
- Backend MobiShop đang hoạt động
- MongoDB được cấu hình trong backend

## 3. Cài đặt dự án

Mở Terminal tại thư mục frontend:

```bash
npm install
```

Tạo file `.env.local` từ `.env.example` nếu chưa có:

```bash
cp .env.example .env.local
```

Cấu hình địa chỉ backend trong `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Không đưa file `.env.local` lên GitHub.

## 4. Chạy ứng dụng

Khởi động backend trước, sau đó chạy frontend:

```bash
npm run dev
```

Mở trình duyệt tại:

```text
http://localhost:3000
```

## 5. Kiểm tra mã nguồn

Chạy ESLint:

```bash
npm run lint
```

Kiểm tra bản build:

```bash
npm run build
```

## 6. Các chức năng chính

| Trang | Chức năng |
|---|---|
| `/` | Dashboard thống kê |
| `/login` | Đăng nhập |
| `/products` | Quản lý sản phẩm |
| `/products/new` | Thêm sản phẩm |
| `/products/[id]/edit` | Chỉnh sửa sản phẩm |
| `/categories` | Quản lý danh mục |
| `/customers` | Quản lý khách hàng |
| `/suppliers` | Quản lý nhà cung cấp |
| `/sales` | Bán hàng và quản lý hóa đơn |

## 7. Cấu trúc thư mục

```text
frontend/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── contexts/
│   ├── lib/
│   └── types/
├── .env.example
├── package.json
└── README.md
```

## 8. Kết nối Backend

Frontend sử dụng REST API của ExpressJS.

Các nhóm API chính:

- Authentication
- Products
- Categories
- Customers
- Suppliers
- Sales
- Upload hình ảnh
- Export báo cáo Excel

Các yêu cầu cần xác thực sử dụng Access Token. Người dùng được phân quyền theo vai trò Admin và Staff.

## 9. Lưu ý

- Backend mặc định chạy tại `http://localhost:5000`.
- Frontend mặc định chạy tại `http://localhost:3000`.
- Cần cấu hình CORS phù hợp ở backend.
- Không chia sẻ Access Token, Refresh Token hoặc thông tin kết nối cơ sở dữ liệu.
- Dữ liệu nghiệp vụ được lưu trữ ở MongoDB thông qua backend.
