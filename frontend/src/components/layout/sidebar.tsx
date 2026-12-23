
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Smartphone,
  Tags,
  Users,
  Truck,
  ShoppingCart,
  ClipboardList,
  ChartColumnIncreasing,
  Settings,
} from "lucide-react";

const menuItems = [
  { label: "Tổng quan", href: "/admin", icon: LayoutDashboard },
  { label: "Sản phẩm", href: "/products", icon: Smartphone },
  { label: "Danh mục", href: "/categories", icon: Tags },
  { label: "Khách hàng", href: "/customers", icon: Users },
  { label: "Nhà cung cấp", href: "/suppliers", icon: Truck },
  { label: "Bán hàng", href: "/sales", icon: ShoppingCart },
  { label: "Đơn đặt online", href: "/admin/orders", icon: ClipboardList },
  { label: "Báo cáo", href: "/reports", icon: ChartColumnIncreasing },
];

function MenuLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <>
      {menuItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              mobile
                ? `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                : `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
            }
          >
            <Icon size={19} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export default function Sidebar() {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-slate-950 text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Smartphone size={23} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">MobiShop</h1>
            <p className="text-xs text-slate-400">
              Quản lý cửa hàng điện thoại
            </p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Menu chính
          </p>
          <nav className="flex flex-col gap-2">
            <MenuLinks />
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-4">
          <Link
            href="/settings"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Settings size={19} />
            Cài đặt
          </Link>
          <p className="mt-4 text-center text-xs text-slate-600">
            MobiShop Management v1.0
          </p>
        </div>
      </aside>

      <nav className="sticky top-[72px] z-20 flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <MenuLinks mobile />
      </nav>
    </>
  );
}
