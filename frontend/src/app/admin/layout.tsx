import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản trị | MobiShop",
  description: "Khu vực quản trị và vận hành cửa hàng MobiShop.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
