
import type { Metadata } from "next";
import { AuthProvider } from "@/contexts/auth-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "MobiShop | Quản lý cửa hàng thiết bị di động",
  description:
    "Hệ thống quản lý sản phẩm, khách hàng, nhà cung cấp và bán hàng MobiShop.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
