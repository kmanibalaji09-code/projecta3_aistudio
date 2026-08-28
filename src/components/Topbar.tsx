import { Search, Bell, Menu, RefreshCw, User as UserIcon } from "lucide-react";
import { useApp } from "../context/AppContext";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user, toggleDrawer, switchRole } = useApp();

  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-ink-200 bg-white px-4 sm:px-6 lg:px-8 shrink-0">
      {/* Left: Menu Trigger & Brand Identity */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleDrawer}
          className="focus-ring flex items-center gap-2 rounded-lg p-1.5 text-ink-700 hover:bg-ink-100 transition-colors group"
          aria-label="Open side navigation drawer"
          title="Open side navigation drawer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-sm font-extrabold text-white shadow-xs group-hover:bg-accent-700 transition-colors">
            A³
          </div>
          <div className="flex items-center gap-1.5 text-left">
            <span className="font-bold tracking-tight text-ink-900 text-sm sm:text-base">
              PROJECT A³
            </span>
            <Menu size={18} className="text-ink-500 group-hover:text-accent-600 transition-colors" />
          </div>
        </button>

        {/* Page Title for Desktop */}
        <div className="hidden lg:block border-l border-ink-200 pl-4">
          <h1 className="text-base font-bold tracking-tight text-ink-900 leading-tight">{title}</h1>
          {subtitle && <p className="text-xs text-ink-500 line-clamp-1">{subtitle}</p>}
        </div>
      </div>

      {/* Center/Right Actions */}
      <div className="flex items-center justify-end gap-2 sm:gap-3">
        {/* Quick Search */}
        <div className="relative hidden md:block w-48 lg:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            type="text"
            placeholder="Search anything..."
            className="focus-ring w-full rounded-lg border border-ink-200 bg-ink-50 py-1.5 pl-8 pr-3 text-xs text-ink-900 placeholder:text-ink-400 focus:bg-white"
          />
        </div>

        {/* Quick Role Switcher Pill */}
        <button
          onClick={switchRole}
          className="hidden xs:flex items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-700 hover:border-accent-300 hover:bg-accent-50/50 hover:text-accent-700 transition-colors"
          title="Switch between Developer and Customer view"
        >
          <RefreshCw size={12} className="text-accent-600" />
          <span className="hidden sm:inline">
            {user?.role === "DEVELOPER" ? "Dev Workspace" : "Customer View"}
          </span>
          <span className="sm:hidden">{user?.role === "DEVELOPER" ? "Dev" : "Cust"}</span>
        </button>

        {/* Notifications */}
        <button
          className="focus-ring relative rounded-lg p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-700 transition-colors"
          aria-label="Notifications"
        >
          <Bell size={17} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-critical-600" />
        </button>

        {/* User Profile Trigger (Clicking slides in the navigation drawer!) */}
        {user && (
          <button
            onClick={toggleDrawer}
            className="focus-ring group flex items-center gap-2 rounded-lg p-1 hover:bg-ink-100 transition-colors border border-transparent hover:border-ink-200"
            aria-label="Open profile and navigation menu"
            title="Tap to open profile & menu drawer"
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-accent-600 text-xs font-bold text-white shadow-xs group-hover:ring-2 group-hover:ring-accent-400 transition-all">
              {user.avatarInitials || <UserIcon size={14} />}
              <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border-2 border-white bg-success-500" />
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-bold text-ink-900 group-hover:text-accent-700 transition-colors">
                {user.name}
              </p>
              <p className="text-[10px] font-semibold text-accent-700 capitalize">
                {user.role.toLowerCase()} • Menu
              </p>
            </div>
          </button>
        )}
      </div>
    </header>
  );
}
