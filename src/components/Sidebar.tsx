import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  Users,
  Wrench,
  BarChart3,
  GitBranch,
  Plug,
  Settings,
  ShoppingBag,
  Star,
  LogOut,
  X,
  RefreshCw,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const developerNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, badge: "Live" },
  { to: "/products", label: "Products", icon: Package },
  { to: "/reviews", label: "Reviews", icon: MessageSquare },
  { to: "/cases", label: "Customer Cases", icon: Users, badge: "AI Sentinel" },
  { to: "/issues", label: "Engineering Issues", icon: Wrench },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/workflow", label: "Agent Workflow & Trace", icon: GitBranch, badge: "CoT Trace" },
  { to: "/integrations", label: "Integrations", icon: Plug },
  { to: "/settings", label: "Settings", icon: Settings },
];

const customerNav = [
  { to: "/feed", label: "Product Feed", icon: ShoppingBag },
  { to: "/my-reviews", label: "My Reviews", icon: Star },
];

export function Sidebar() {
  const { user, logout, switchRole, drawerOpen, setDrawerOpen } = useApp();
  const navigate = useNavigate();

  // Close drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  if (!user) return null;

  const isDeveloper = user.role === "DEVELOPER";
  const primaryNav = isDeveloper ? developerNav : customerNav;

  const handleNavClick = () => {
    setDrawerOpen(false);
  };

  const handleSwitchRole = () => {
    switchRole();
    setDrawerOpen(false);
    navigate(isDeveloper ? "/feed" : "/dashboard");
  };

  return (
    <>
      {/* Backdrop overlay */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
          aria-hidden="true"
        />
      )}

      {/* Side-Drawer Container sliding from the left */}
      <aside
        id="side-drawer-navigation"
        aria-label="Navigation drawer"
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-r border-ink-200 bg-white shadow-2xl transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header with Brand & Close Button */}
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-sm font-extrabold text-white shadow-xs">
              A³
            </div>
            <div>
              <span className="text-[15px] font-bold tracking-tight text-ink-900">PROJECT A³</span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-accent-700">
                Navigation Drawer
              </span>
            </div>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="focus-ring rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 transition-colors"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Profile Card (Interactive) */}
        <div className="border-b border-ink-100 bg-gradient-to-b from-ink-50/80 to-white p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-600 text-base font-bold text-white shadow-sm ring-2 ring-white">
              {user.avatarInitials}
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-success-500" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-bold text-ink-900">{user.name}</p>
                {isDeveloper ? (
                  <ShieldCheck size={14} className="text-accent-600 shrink-0" />
                ) : (
                  <UserCheck size={14} className="text-success-600 shrink-0" />
                )}
              </div>
              <p className="truncate text-xs text-ink-500">{user.email}</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isDeveloper
                      ? "bg-accent-100 text-accent-700"
                      : "bg-success-100 text-success-700"
                  }`}
                >
                  {isDeveloper ? "Developer Mode" : "Customer Mode"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Role Switcher Inside Profile Card */}
          <button
            onClick={handleSwitchRole}
            className="mt-3 flex w-full items-center justify-between rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 shadow-2xs transition-colors hover:border-accent-300 hover:bg-accent-50/50 hover:text-accent-700"
          >
            <div className="flex items-center gap-2">
              <RefreshCw size={13} className="text-accent-600" />
              <span>Switch to {isDeveloper ? "Customer Feed" : "Developer Workspace"}</span>
            </div>
            <ChevronRight size={14} className="text-ink-400" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          <div>
            <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-400">
              {isDeveloper ? "Developer Workspace" : "Customer Portal"}
            </p>
            <ul className="space-y-0.5">
              {primaryNav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={handleNavClick}
                    className={({ isActive }) =>
                      `focus-ring flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-accent-50 text-accent-700 font-semibold shadow-2xs"
                          : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon size={18} strokeWidth={2} className="shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="rounded-full bg-accent-100 px-2 py-0.5 text-[10px] font-bold text-accent-700">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {isDeveloper && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                Customer View (Preview)
              </p>
              <ul className="space-y-0.5">
                {customerNav.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={handleNavClick}
                      className={({ isActive }) =>
                        `focus-ring flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-accent-50 text-accent-700 font-semibold"
                            : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                        }`
                      }
                    >
                      <item.icon size={18} strokeWidth={2} className="shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sentinel AI Badge in Drawer */}
          <div className="rounded-xl border border-accent-100 bg-accent-50/50 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-accent-800">
              <Sparkles size={14} className="text-accent-600" />
              <span>Sentinel AI Engine Active</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-accent-950/70">
              Autonomous review sentiment ingestion & automated diagnostics.
            </p>
          </div>
        </nav>

        {/* Drawer Footer Actions */}
        <div className="border-t border-ink-200 p-3 space-y-1 bg-ink-50/50">
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-600 hover:bg-white hover:text-critical-600 hover:shadow-2xs transition-colors"
          >
            <LogOut size={16} />
            <span>Sign Out / Change Account</span>
          </button>
        </div>
      </aside>
    </>
  );
}
