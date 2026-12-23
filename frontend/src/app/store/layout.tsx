import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cửa hàng | MobiShop",
  description: "Danh mục, sản phẩm và thông tin đặt hàng tại MobiShop.",
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen">{children}</div>;
}
