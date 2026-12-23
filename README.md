# MobiShop

MobiShop là ứng dụng quản lý cửa hàng thiết bị di động kết hợp khu vực bán hàng trực tuyến. Dự án sử dụng Next.js cho giao diện, Express.js cho REST API và MongoDB Atlas thông qua Mongoose.

## Công nghệ
- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
- Form và validation: React Hook Form, Zod.
- Backend: Node.js, Express, kiến trúc MVC.
- Cơ sở dữ liệu: MongoDB Atlas, Mongoose.
- Xác thực: JWT access token và refresh token HttpOnly cookie, phân quyền Admin/Staff.
- Tính năng mở rộng: Cloudinary upload, xuất Excel, giỏ hàng, checkout COD và quản lý trạng thái đơn.

## Chức năng

### Khách hàng
- Xem trang chủ, danh mục, danh sách và chi tiết sản phẩm.
- Tìm kiếm và lọc theo thương hiệu/khoảng giá.
- Thêm, thay đổi số lượng và xóa sản phẩm khỏi giỏ hàng.
- Đặt hàng COD với xác thực dữ liệu ở Frontend và Backend.
- Backend tự xác định giá bán và kiểm tra tồn kho bằng MongoDB transaction.

### Admin/Staff
- Đăng nhập, khôi phục phiên bằng refresh token.
- Quản lý sản phẩm, danh mục, khách hàng và nhà cung cấp.
- Lập hóa đơn bán hàng, theo dõi tồn kho.
- Xem và xử lý đơn đặt hàng online.
- Admin có quyền hủy hóa đơn và xuất Excel theo phân quyền.

## Chạy dự án local

Yêu cầu Node.js 24.x và MongoDB Atlas hoặc MongoDB replica set.

### Backend
```powershell
cd backend
npm ci
Copy-Item .env.example .env
# Điền MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET và Cloudinary credentials nếu dùng upload ảnh.
npm run seed
npm run dev
```

Backend mặc định chạy tại `http://localhost:5000`; kiểm tra `GET /api/health`.

### Frontend
Mở terminal khác:
```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Frontend mặc định chạy tại `http://localhost:3000`.

## Biến môi trường

Không commit các file `.env`, `.env.local`, mật khẩu, JWT secrets hoặc Cloudinary API secret.

Backend cần:
- `PORT`
- `NODE_ENV`
- `CLIENT_URL`
- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `ACCESS_TOKEN_EXPIRES_IN`
- `REFRESH_TOKEN_EXPIRES_IN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

Frontend:
- `NEXT_PUBLIC_API_URL`: URL Backend kết thúc bằng `/api`.
- `API_INTERNAL_URL`: tùy chọn, URL Backend mà Next.js Server Action gọi; nếu bỏ trống sẽ dùng `NEXT_PUBLIC_API_URL`.

## Triển khai
- Frontend: Vercel, Root Directory `frontend`.
- Backend: Render Blueprint từ `render.yaml`, Root Directory `backend`.
- Database: MongoDB Atlas.
- Sau khi có domain Frontend, đặt `CLIENT_URL` ở Render bằng đúng origin Vercel (không thêm `/api`).
- Đặt `NEXT_PUBLIC_API_URL` ở Vercel thành URL Render kết thúc bằng `/api`, sau đó redeploy.
- Render cần `MONGODB_URI` và các JWT secrets. Tạo secrets ngẫu nhiên đủ dài; không dùng lại secrets môi trường phát triển.

## Kiểm tra
- Backend: `npm run check`.
- Frontend: `npm run lint`, `npm test`, `npm run build`.
- GitHub Actions tự thực hiện các bước kiểm tra này khi push lên nhánh `feature/backend-setup`.

## API cửa hàng
- `GET /api/store/products`: danh sách sản phẩm đang kinh doanh.
- `GET /api/store/products/:id`: chi tiết sản phẩm.
- `GET /api/store/categories`: danh sách danh mục đang hoạt động.
- `POST /api/store/orders`: tạo đơn COD cho khách.
- `GET /api/store/orders`: danh sách đơn (Admin/Staff).
- `PATCH /api/store/orders/:id/status`: cập nhật trạng thái (Admin/Staff).
