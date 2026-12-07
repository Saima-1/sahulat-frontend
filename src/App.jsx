import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Auth from "./pages/Auth";
import MyBookings from "./pages/MyBookings";
import BookingDetail from "./pages/BookingDetail";
import Track from "./pages/Track";
import Wallet from "./pages/Wallet";
import ProviderJobs from "./pages/provider/ProviderJobs";
import ProviderAvailability from "./pages/provider/ProviderAvailability";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminServices from "./pages/admin/AdminServices";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminUsers from "./pages/admin/AdminUsers";

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("sahulat_theme") || "dark";
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sahulat_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem("sahulat_theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleAuthSuccess = (authUser) => {
    setUser(authUser);
    localStorage.setItem("sahulat_user", JSON.stringify(authUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("sahulat_user");
    localStorage.removeItem("sahulat_token");
    window.dispatchEvent(new Event("sahulat:logout"));
  };

  const isDark = theme === "dark";
  const isAuthenticated = Boolean(user && user.authField && user.authValue);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-br from-[#07040e] via-[#100720] to-[#080411] text-slate-100"
          : "bg-gradient-to-br from-purple-50 via-white to-violet-100 text-slate-950"
      }`}
    >
      {isAuthenticated && (
        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          user={user}
          onLogout={handleLogout}
        />
      )}

      <main
        className={`${
          isAuthenticated ? "lg:pl-72 pt-16 lg:pt-0" : ""
        } min-h-screen transition-all duration-300`}
      >
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {!isAuthenticated ? (
            <Auth theme={theme} onAuthSuccess={handleAuthSuccess} />
          ) : (
            <>
              {/* Active Auth Field, Value & Role ID Banner */}
              <div
                className={`mb-6 px-4 py-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold ${
                  isDark
                    ? "bg-[#150a2b] border-purple-400/30 text-slate-100"
                    : "bg-white border-purple-300 text-slate-950 shadow-sm"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-extrabold ${
                      isDark ? "text-purple-300" : "text-purple-900"
                    }`}
                  >
                    Authenticated By:
                  </span>
                  <span
                    className={`px-3 py-1 rounded-lg border font-extrabold ${
                      isDark
                        ? "bg-purple-900/60 border-purple-400/35 text-white"
                        : "bg-purple-100 border-purple-300 text-purple-950"
                    }`}
                  >
                    {user.authField}: {user.authValue}
                  </span>
                  {user.id && (
                    <span
                      className={`px-3 py-1 rounded-lg border font-extrabold ${
                        isDark
                          ? "bg-fuchsia-950/60 border-fuchsia-400/35 text-fuchsia-200"
                          : "bg-violet-100 border-violet-300 text-violet-950"
                      }`}
                    >
                      ID: {user.id}
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs font-extrabold capitalize ${
                    isDark ? "text-purple-200" : "text-purple-900"
                  }`}
                >
                  Role: {user.role}
                </span>
              </div>

              <Routes>
                <Route path="/" element={<Home theme={theme} user={user} />} />
                <Route
                  path="/services"
                  element={<Services theme={theme} user={user} />}
                />
                <Route
                  path="/auth"
                  element={<Auth theme={theme} onAuthSuccess={handleAuthSuccess} />}
                />
                <Route
                  path="/my-bookings"
                  element={<MyBookings theme={theme} user={user} />}
                />
                <Route
                  path="/bookings/:id"
                  element={<BookingDetail theme={theme} user={user} />}
                />
                <Route path="/track" element={<Track theme={theme} user={user} />} />
                <Route path="/wallet" element={<Wallet theme={theme} user={user} />} />

                {/* Provider Routes */}
                <Route
                  path="/provider/jobs"
                  element={<ProviderJobs theme={theme} user={user} />}
                />
                <Route
                  path="/provider/availability"
                  element={<ProviderAvailability theme={theme} user={user} />}
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={<AdminDashboard theme={theme} user={user} />}
                />
                <Route
                  path="/admin/services"
                  element={<AdminServices theme={theme} user={user} />}
                />
                <Route
                  path="/admin/providers"
                  element={<AdminProviders theme={theme} user={user} />}
                />
                <Route
                  path="/admin/bookings"
                  element={<AdminBookings theme={theme} user={user} />}
                />
                <Route
                  path="/admin/users"
                  element={<AdminUsers theme={theme} user={user} />}
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
