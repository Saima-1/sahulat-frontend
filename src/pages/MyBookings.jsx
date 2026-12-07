import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  CalendarCheck,
  MapPin,
  Clock,
  Copy,
  Navigation,
  Trash2,
  PlusCircle,
  Sparkles,
  LocateFixed,
} from "lucide-react";

export default function MyBookings({ theme = "dark" }) {
  const isDark = theme === "dark";
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      setBookings(Array.isArray(saved) ? saved : []);
    } catch {
      setBookings([]);
    }
  }, []);

  const handleCopyTracking = (trackingId) => {
    navigator.clipboard?.writeText(trackingId);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: `Copied: ${trackingId}`,
      showConfirmButton: false,
      timer: 1300,
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
    });
  };

  const handleShareLiveLocation = (booking) => {
    if (!navigator.geolocation) {
      Swal.fire({
        icon: "error",
        title: "Geolocation Unavailable",
        text: "Aapka browser current location support nahi karta.",
        confirmButtonColor: "#7c3aed",
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;

        const updated = bookings.map((b) =>
          b.id === booking.id
            ? {
                ...b,
                coordinates: { lat, lng },
                locationSharedWithProvider: true,
                mapsLink,
              }
            : b
        );
        setBookings(updated);
        localStorage.setItem("sahulat_bookings", JSON.stringify(updated));

        Swal.fire({
          icon: "success",
          title: "Current Location Shared!",
          text: `Aapki current location (${lat}, ${lng}) provider ke saath share kar di gayi hai.`,
          confirmButtonColor: "#7c3aed",
          background: isDark ? "#120924" : "#ffffff",
          color: isDark ? "#f8fafc" : "#0f172a",
        });
      },
      () => {
        Swal.fire({
          icon: "warning",
          title: "Permission Denied",
          text: "Current location share karne ke liye location access allow karein.",
          confirmButtonColor: "#7c3aed",
          background: isDark ? "#120924" : "#ffffff",
          color: isDark ? "#f8fafc" : "#0f172a",
        });
      }
    );
  };

  const handleCancelBooking = async (id) => {
    const res = await Swal.fire({
      icon: "warning",
      title: "Booking Cancel Karein?",
      text: "Kya aap is booking ko list se remove karna chahte hain?",
      showCancelButton: true,
      confirmButtonText: "Haan, Remove",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: isDark ? "#312e81" : "#64748b",
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
    });

    if (res.isConfirmed) {
      const updated = bookings.filter((b) => b.id !== id);
      setBookings(updated);
      localStorage.setItem("sahulat_bookings", JSON.stringify(updated));
    }
  };

  const getStatusClasses = (status) => {
    if (status === "Confirmed" || status === "Completed") {
      return isDark
        ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
        : "bg-emerald-100 text-emerald-900 border-emerald-300";
    }
    if (status === "Rejected") {
      return isDark
        ? "bg-rose-500/25 text-rose-200 border-rose-400/45"
        : "bg-rose-100 text-rose-900 border-rose-300";
    }
    return isDark
      ? "bg-amber-500/20 text-amber-200 border-amber-400/45"
      : "bg-amber-100 text-amber-950 border-amber-300";
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/15 text-white mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Customer Bookings & Tracking IDs
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            My Bookings
          </h1>
          <p className="text-sm font-medium text-purple-100 mt-1">
            Provider accept karega tabhi status <strong>Confirmed</strong> hoga.
            Yahan se current location bhi share kar sakte hain.
          </p>
        </div>

        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold bg-white text-purple-950 hover:bg-purple-100 transition shadow-lg"
        >
          <PlusCircle className="w-4 h-4" />
          Book New Service
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div
          className={`rounded-3xl p-10 text-center border ${
            isDark
              ? "bg-[#120924] border-purple-400/25 text-white"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <CalendarCheck className="w-12 h-12 mx-auto mb-3 text-purple-400" />
          <h2 className="text-lg font-extrabold">Abhi Koi Booking Nahi Hai</h2>
          <p
            className={`text-sm font-medium mt-1 mb-5 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Services page par ja kar koi bhi service book karein.
          </p>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg"
          >
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className={`rounded-3xl p-5 sm:p-6 border flex flex-col justify-between gap-4 transition-all ${
                isDark
                  ? "bg-[#130926] border-purple-400/30 text-white shadow-xl"
                  : "bg-white border-purple-300 text-slate-950 shadow-md"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        isDark ? "text-purple-300" : "text-purple-800"
                      }`}
                    >
                      Booking #{booking.id}
                    </span>
                    <h3 className="text-lg font-black mt-0.5">
                      {booking.serviceName}
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusClasses(
                      booking.status
                    )}`}
                  >
                    {booking.status || "Pending"}
                  </span>
                </div>

                {/* Tracking ID Box */}
                <div
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                    isDark
                      ? "bg-[#090514] border-purple-400/35"
                      : "bg-purple-50 border-purple-200"
                  }`}
                >
                  <div>
                    <span className="block text-[11px] font-bold uppercase opacity-75">
                      Tracking ID
                    </span>
                    <span className="text-sm font-black tracking-wide text-purple-400">
                      {booking.trackingId}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyTracking(booking.trackingId)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                      isDark
                        ? "bg-purple-900/50 text-white border-purple-400/35 hover:bg-purple-800/60"
                        : "bg-white text-purple-950 border-purple-300 hover:bg-purple-100"
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>

                <div className="space-y-1.5 text-sm font-semibold">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>{booking.address}</span>
                  </p>
                  {booking.locationSharedWithProvider && booking.coordinates && (
                    <p className="text-xs font-bold text-emerald-400">
                      Live Location Shared: {booking.coordinates.lat},{" "}
                      {booking.coordinates.lng}
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>
                      {booking.duration} • {booking.createdAt}
                    </span>
                  </p>
                </div>
              </div>

              <div
                className={`pt-4 border-t flex flex-wrap items-center justify-between gap-2 ${
                  isDark ? "border-purple-400/25" : "border-purple-200"
                }`}
              >
                <span className="text-base font-black text-purple-400">
                  PKR {Number(booking.price || 0).toLocaleString()}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareLiveLocation(booking)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                      isDark
                        ? "bg-[#090514] text-purple-200 border-purple-400/35 hover:bg-purple-900/40"
                        : "bg-purple-50 text-purple-950 border-purple-300 hover:bg-purple-100"
                    }`}
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    Share Location
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/track?id=${encodeURIComponent(booking.trackingId)}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow hover:opacity-95 transition"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Track
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(booking.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold bg-rose-600 text-white hover:bg-rose-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}