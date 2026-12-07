import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Home,
  Wrench,
  CalendarCheck,
  MapPin,
  Wallet,
  Briefcase,
  ShieldCheck,
  LogIn,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
} from "lucide-react";

export default function Navbar({
  theme = "dark",
  onToggleTheme,
  user = null,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const isDark = theme === "dark";

  const fireThemedAlert = (options) => {
    return Swal.fire({
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
      confirmButtonColor: "#7c3aed",
      cancelButtonColor: isDark ? "#312e81" : "#64748b",
      customClass: {
        popup:
          "rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-950/50 backdrop-blur-xl",
      },
      ...options,
    });
  };

  const navItems = [
    { to: "/", label: "Dashboard", icon: Home },
    { to: "/services", label: "Services", icon: Wrench },
    { to: "/my-bookings", label: "My Bookings", icon: CalendarCheck },
    { to: "/track", label: "Live Track", icon: MapPin },
    { to: "/wallet", label: "Wallet", icon: Wallet },
    ...(user?.role === "provider"
      ? [
          { to: "/provider/jobs", label: "Provider Jobs", icon: Briefcase },
          {
            to: "/provider/availability",
            label: "Availability",
            icon: CalendarCheck,
          },
        ]
      : []),
    ...(user?.role === "admin"
      ? [{ to: "/admin", label: "Admin Panel", icon: ShieldCheck }]
      : []),
  ];

  const handleAuthClick = () => {
    setMobileOpen(false);
    navigate("/auth");
  };

  const handleLogoutClick = () => {
    fireThemedAlert({
      icon: "warning",
      title: "Logout karna chahte hain?",
      text: "Logout ke baad dobara authentication page open hoga.",
      showCancelButton: true,
      confirmButtonText: "Haan, Logout",
      cancelButtonText: "Cancel",
    }).then((res) => {
      if (res.isConfirmed) {
        onLogout?.();
        fireThemedAlert({
          icon: "success",
          title: "Logged Out",
          text: "Aap logout ho gaye hain. Dobara login/signup karein.",
          timer: 1400,
          showConfirmButton: false,
        });
      }
    });
  };

  const handleThemeSwitch = () => {
    onToggleTheme?.();
    const nextMode = isDark ? "Light" : "Dark";
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: isDark ? "sun" : "moon",
      title: `${nextMode} Theme Active`,
      showConfirmButton: false,
      timer: 1300,
      background: !isDark ? "#120924" : "#ffffff",
      color: !isDark ? "#f8fafc" : "#0f172a",
    });
  };

  const sidebarClasses = isDark
    ? "bg-gradient-to-b from-[#090512] via-[#130926] to-[#080410] text-slate-100 border-r border-purple-400/25 shadow-2xl shadow-black/60"
    : "bg-gradient-to-b from-white via-purple-50 to-purple-100/80 text-slate-950 border-r border-purple-300 shadow-xl shadow-purple-200/50";

  return (
    <>
      {/* Mobile Top Bar */}
      <div
        className={`lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 backdrop-blur-xl transition-all duration-300 ${
          isDark
            ? "bg-[#090512]/95 text-white border-b border-purple-400/25"
            : "bg-white/95 text-slate-950 border-b border-purple-300"
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-black via-purple-700 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span
            className={`font-black tracking-wide text-lg ${
              isDark ? "text-white" : "text-purple-950"
            }`}
          >
            SAHULAT
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleThemeSwitch}
            aria-label="Toggle Theme"
            className={`p-2 rounded-xl border transition-all duration-200 active:scale-95 ${
              isDark
                ? "bg-purple-950/80 border-purple-400/35 text-amber-300"
                : "bg-white border-purple-300 text-purple-900"
            }`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-purple-900" />
            )}
          </button>
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="p-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-600/30 transition-transform active:scale-95"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-72 flex flex-col justify-between p-4 transition-transform duration-300 ease-out ${sidebarClasses} ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div
            className={`flex items-center justify-between pb-4 mb-4 border-b ${
              isDark ? "border-purple-400/25" : "border-purple-300"
            }`}
          >
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 group"
            >
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-black via-purple-700 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-700/40 group-hover:rotate-6 transition-transform duration-300">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <div
                  className={`font-black tracking-wider text-lg ${
                    isDark ? "text-white" : "text-purple-950"
                  }`}
                >
                  SAHULAT
                </div>
                <p
                  className={`text-xs font-semibold ${
                    isDark ? "text-purple-300" : "text-purple-800"
                  }`}
                >
                  Smart Home & Care Hub
                </p>
              </div>
            </Link>

            <button
              onClick={handleThemeSwitch}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className={`hidden lg:flex p-2.5 rounded-xl border transition-all duration-200 hover:scale-105 active:scale-95 ${
                isDark
                  ? "bg-[#1b0d38] border-purple-400/35 text-amber-300 hover:bg-purple-900/60"
                  : "bg-white border-purple-300 text-purple-950 hover:bg-purple-50"
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-245px)] pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-purple-700/40 translate-x-1"
                        : isDark
                        ? "text-slate-100 hover:bg-purple-900/50 hover:text-white hover:translate-x-1"
                        : "text-slate-900 hover:bg-purple-200/80 hover:text-purple-950 hover:translate-x-1"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User / Auth Field Info */}
        <div
          className={`pt-3 mt-3 border-t ${
            isDark ? "border-purple-400/25" : "border-purple-300"
          }`}
        >
          {user ? (
            <div
              className={`p-3 rounded-2xl border ${
                isDark
                  ? "bg-[#170b2e] border-purple-400/30 text-slate-100"
                  : "bg-white border-purple-300 text-slate-950"
              }`}
            >
              <div className="mb-2.5 space-y-1">
                <p className="text-sm font-extrabold truncate">
                  {user.name || "User"}
                </p>
                {user.authField && user.authValue && (
                  <p
                    className={`text-xs font-bold truncate ${
                      isDark ? "text-purple-300" : "text-purple-900"
                    }`}
                  >
                    {user.authField}: {user.authValue}
                  </p>
                )}
                <span
                  className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full border capitalize ${
                    isDark
                      ? "bg-purple-800/50 text-purple-200 border-purple-400/35"
                      : "bg-purple-100 text-purple-950 border-purple-300"
                  }`}
                >
                  {user.role || "member"}
                </span>
              </div>
              <button
                onClick={handleLogoutClick}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-extrabold bg-gradient-to-r from-rose-600 to-purple-700 text-white hover:opacity-95 transition active:scale-95"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={handleAuthClick}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-extrabold bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-purple-700/35 hover:shadow-purple-600/55 hover:scale-[1.02] active:scale-95 transition-all duration-200"
            >
              <LogIn className="w-4 h-4" />
              Login / Sign Up
            </button>
          )}
        </div>
      </aside>
    </>
  );
}