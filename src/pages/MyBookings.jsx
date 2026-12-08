import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Calendar,
  MapPin,
  Clock,
  Navigation,
  Trash2,
  ExternalLink,
  Sparkles,
} from "lucide-react";

const STATUS_STYLES = {
  Pending: "bg-amber-500/20 text-amber-300 border-amber-400/40",
  Confirmed: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  Completed: "bg-purple-500/20 text-purple-300 border-purple-400/40",
  Cancelled: "bg-rose-500/20 text-rose-300 border-rose-400/40",
};

export default function MyBookings({ theme = "dark", user = null }) {
  const isDark = theme === "dark";
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);

  const currentOwnerKey =
    user?.ownerKey ||
    `customer::${(user?.authValue || user?.email || user?.phone || "guest")
      .toString()
      .toLowerCase()}::${user?.id || "guest"}`;

  const loadBookings = () => {
    try {
      const raw = JSON.parse(localStorage.getItem("sahulat_bookings") || "[]");
      if (!Array.isArray(raw)) {
        setBookings([]);
        return;
      }
      const owned = raw.filter((b) => b && b.customerOwnerKey === currentOwnerKey);
      setBookings(owned);
    } catch {
      setBookings([]);
    }
  };

  useEffect(() => {
    loadBookings();
    const handleStorage = () => loadBookings();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [currentOwnerKey]);

  const handleCancelBooking = async (bookingId) => {
    const res = await Swal.fire({
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: isDark ? "#312e81" : "#64748b",
      icon: "warning",
      title: "Cancel Booking?",
      text: "Kya aap waqai is booking ko cancel karna chahte hain?",
      showCancelButton: true,
      confirmButtonText: "Yes, Cancel",
      cancelButtonText: "Keep It",
    });

    if (!res.isConfirmed) return;

    try {
      const raw = JSON.parse(localStorage.getItem("sahulat_bookings") || "[]");
      const updatedAll = Array.isArray(raw)
        ? raw.map((item) =>
            item?.id === bookingId ? { ...item, status: "Cancelled" } : item
          )
        : [];
      localStorage.setItem("sahulat_bookings", JSON.stringify(updatedAll));
      loadBookings();
    } catch {
      // ignore error
    }
  };

  const handleTrackBooking = (trackingId) => {
    if (trackingId) {
      try {
        localStorage.setItem("sahulat_latest_tracking_id", trackingId);
      } catch {
        // ignore
      }
    }
    navigate("/track", { state: { trackingId } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            Private Bookings
          </span>
          <h1
            className={`text-2xl sm:text-3xl font-black mt-1 ${
              isDark ? "text-white" : "text-slate-950"
            }`}
          >
            My Bookings
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate("/services")}
          className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow hover:opacity-95 transition"
        >
          + Book New Service
        </button>
      </div>

      {bookings.length === 0 ? (
        <div
          className={`rounded-2xl p-8 text-center border space-y-3 ${
            isDark
              ? "bg-[#120924] border-purple-500/25 text-slate-300"
              : "bg-white border-purple-200 text-slate-700"
          }`}
        >
          <Calendar className="w-9 h-9 mx-auto text-purple-400" />
          <p className="font-bold text-base">
            Aapke account mein abhi koi booking nahi hai.
          </p>
          <button
            type="button"
            onClick={() => navigate("/services")}
            className="px-4 py-2 rounded-xl text-xs font-extrabold bg-purple-600 text-white"
          >
            Browse Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bookings.map((b, idx) => {
            const badgeClass =
              STATUS_STYLES[b?.status] || STATUS_STYLES.Pending;

            return (
              <div
                key={b?.id || idx}
                className={`rounded-2xl p-5 border space-y-4 ${
                  isDark
                    ? "bg-[#120924] border-purple-500/25 text-slate-100"
                    : "bg-white border-purple-200 text-slate-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-extrabold text-purple-400 block">
                      {b?.trackingId || "TRK-PENDING"}
                    </span>
                    <h2 className="text-lg font-black">
                      {b?.serviceName || "Service"}
                    </h2>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border ${badgeClass}`}
                  >
                    {b?.status || "Pending"}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs sm:text-sm">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{b?.address || "No address provided"}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{b?.createdAt || "Recently booked"}</span>
                  </p>
                  <p className="font-extrabold text-purple-400">
                    PKR {Number(b?.price || 0).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-purple-500/20">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTrackBooking(b?.trackingId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-purple-600/20 border border-purple-400/40 text-purple-300 hover:bg-purple-600/30 transition"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Track Live
                    </button>

                    {b?.mapsLink && (
                      <a
                        href={b.mapsLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-purple-400/25 hover:bg-purple-500/10"
                      >
                        Map
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {b?.status !== "Cancelled" && b?.status !== "Completed" && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b?.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold text-rose-400 hover:bg-rose-500/15 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}