
import { Bell, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div>
        <h2 className="text-lg font-bold text-slate-800">
          Hệ thống quản lý
        </h2>
        <p className="hidden text-xs text-slate-500 sm:block">
          Quản lý cửa hàng thiết bị di động MobiShop
        </p>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="w-40 bg-transparent text-sm outline-none lg:w-52"
          />
        </div>

        <button
          type="button"
          aria-label="Thông báo"
          className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
            TA
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Tiến Anh
            </p>
            <p className="text-xs text-slate-500">Tài khoản</p>
          </div>
        </div>
      </div>
    </header>
  );
}
