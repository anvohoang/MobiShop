
"use client";

import Link from "next/link";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Store,
  CalendarClock,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { useAuth } from "@/contexts/auth-context";

// Hiển thị thời gian theo múi giờ của máy tính đang sử dụng
const formatDate = (value?: string | null) => {
  if (!value) return "Chưa có thông tin";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Chưa có thông tin";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
};

export default function SettingsPage() {
  const { user } = useAuth();

  const roleLabel =
    user?.role === "admin" ? "Quản trị viên" : "Nhân viên";

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Tiêu đề trang */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Cài đặt hệ thống
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Thông tin tài khoản và hệ thống quản lý MobiShop.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Về tổng quan
          </Link>
        </div>

        {/* Thông tin tài khoản */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-4 border-b border-slate-100 bg-slate-50 p-5 sm:p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <UserRound size={28} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Thông tin tài khoản
              </h2>

              <p className="text-sm text-slate-500">
                Thông tin của người đang đăng nhập.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
            {/* Họ tên */}
            <div className="flex items-start gap-3">
              <UserRound
                className="mt-1 text-slate-400"
                size={19}
              />

              <div>
                <p className="text-xs text-slate-500">
                  Họ và tên
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {user?.name || "Chưa có thông tin"}
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3">
              <Mail
                className="mt-1 text-slate-400"
                size={19}
              />

              <div>
                <p className="text-xs text-slate-500">
                  Email đăng nhập
                </p>

                <p className="mt-1 break-all font-semibold text-slate-900">
                  {user?.email || "Chưa có thông tin"}
                </p>
              </div>
            </div>

            {/* Vai trò */}
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-1 text-slate-400"
                size={19}
              />

              <div>
                <p className="text-xs text-slate-500">
                  Vai trò
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {roleLabel}
                </p>
              </div>
            </div>

            {/* Trạng thái */}
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-1 text-slate-400"
                size={19}
              />

              <div>
                <p className="text-xs text-slate-500">
                  Trạng thái tài khoản
                </p>

                <span
                  className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    user?.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {user?.isActive
                    ? "Đang hoạt động"
                    : "Đã khóa"}
                </span>
              </div>
            </div>

            {/* Lần đăng nhập gần nhất */}
            <div className="flex items-start gap-3 sm:col-span-2">
              <CalendarClock
                className="mt-1 text-slate-400"
                size={19}
              />

              <div>
                <p className="text-xs text-slate-500">
                  Đăng nhập gần nhất
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {formatDate(user?.lastLoginAt)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bảo mật tài khoản */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <LockKeyhole
              className="text-blue-600"
              size={22}
            />

            <h2 className="font-bold text-slate-900">
              Bảo mật tài khoản
            </h2>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-800">
              Mật khẩu đăng nhập
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Mật khẩu không được hiển thị trên trang này.
              Hệ thống lưu mật khẩu dưới dạng mã hóa để bảo vệ tài khoản.
            </p>
          </div>
        </section>

        {/* Thông tin cửa hàng */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <Store
              className="text-blue-600"
              size={22}
            />

            <h2 className="font-bold text-slate-900">
              Thông tin cửa hàng
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Tên hệ thống
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                MobiShop
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Lĩnh vực
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                Kinh doanh thiết bị di động
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-slate-400">
            Đây là thông tin nhận diện hệ thống. Chức năng chỉnh sửa
            thông tin cửa hàng và thay đổi mật khẩu cần được bổ sung
            API ở Backend trước khi có thể lưu thay đổi.
          </p>
        </section>

        <p className="text-center text-xs text-slate-400">
          MobiShop Management v1.0
        </p>
      </div>
    </AppShell>
  );
}
