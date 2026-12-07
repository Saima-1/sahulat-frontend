import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  MapPin,
  Search,
  CheckCircle2,
  PackageCheck,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export default function Track({ theme = "dark" }) {
  const isDark = theme === "dark";
  const [searchParams] = useSearchParams();
  const [trackingInput, setTrackingInput] = useState("");
  const [matchedBooking, setMatchedBooking] = useState(null);

  const findBooking = (queryId) => {
    const clean = (queryId || "").trim().toUpperCase();
    if (!clean) return null;
    try {
      const list = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      if (!Array.isArray(list)) return null;
      return (
        list.find(
          (item) =>
            (item.trackingId || "").toUpperCase() === clean ||
            (item.id || "").toUpperCase() === clean
        ) || null
      );
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const paramId =
      searchParams.get("id") ||
      localStorage.getItem("sahulat_latest_tracking_id") ||
      "";
    if (paramId) {
      setTrackingInput(paramId);
      setMatchedBooking(findBooking(paramId));
    }
  }, [searchParams]);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const found = findBooking(trackingInput);
    setMatchedBooking(found);
    if (!found) {
      Swal.fire({
        icon: "info",
        title: "Tracking ID Not Found",
        text: "Is Tracking ID ke mutabiq koi booking nahi mili.",
        confirmButtonColor: "#7c3aed",
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
      });
    }
  };

  const mapEmbedSrc = matchedBooking?.coordinates
    ? `https://www.google.com/maps?q=${matchedBooking.coordinates.lat},${matchedBooking.coordinates.lng}&z=15&output=embed`
    : `https://www.google.com/maps?q=${encodeURIComponent(
        matchedBooking?.address || "Karachi, Pakistan"
      )}&z=14&output=embed`;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/15 text-white mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Real-Time Booking Tracker
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          Track Your Service Booking
        </h1>
        <p className="text-sm font-medium text-purple-100 mt-1">
          Tracking ID enter karein aur booking status (Pending / Confirmed) +
          Google Map dekhein.
        </p>
      </div>

      <form
        onSubmit={handleTrackSubmit}
        className={`rounded-3xl p-5 sm:p-6 border flex flex-col sm:flex-row gap-3 ${
          isDark
            ? "bg-[#130926] border-purple-400/30 text-white"
            : "bg-white border-purple-300 text-slate-950 shadow-md"
        }`}
      >
        <div className="relative flex-1">
          <Search
            className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
              isDark ? "text-purple-300" : "text-purple-800"
            }`}
          />
          <input
            type="text"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="Enter Tracking ID (e.g. TRK-482910)"
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm font-bold border outline-none focus:ring-2 focus:ring-purple-500 ${
              isDark
                ? "bg-[#090514] border-purple-400/35 text-white placeholder:text-slate-400"
                : "bg-purple-50/50 border-purple-300 text-slate-950 placeholder:text-slate-500"
            }`}
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl text-sm font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg hover:opacity-95 transition"
        >
          Track Booking
        </button>
      </form>

      {matchedBooking && (
        <div
          className={`rounded-3xl p-6 border space-y-4 ${
            isDark
              ? "bg-[#130926] border-purple-400/35 text-white shadow-xl"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-black">
                {matchedBooking.serviceName} ({matchedBooking.trackingId})
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                matchedBooking.status === "Confirmed" ||
                matchedBooking.status === "Completed"
                  ? isDark
                    ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                    : "bg-emerald-100 text-emerald-900 border-emerald-300"
                  : isDark
                  ? "bg-amber-500/20 text-amber-200 border-amber-400/45"
                  : "bg-amber-100 text-amber-950 border-amber-300"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {matchedBooking.status || "Pending"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm font-semibold">
            <div
              className={`p-3.5 rounded-2xl border ${
                isDark
                  ? "bg-[#090514] border-purple-400/25"
                  : "bg-purple-50 border-purple-200"
              }`}
            >
              <span className="block text-xs font-bold uppercase opacity-75">
                Customer
              </span>
              {matchedBooking.customerName}
            </div>

            <div
              className={`p-3.5 rounded-2xl border ${
                isDark
                  ? "bg-[#090514] border-purple-400/25"
                  : "bg-purple-50 border-purple-200"
              }`}
            >
              <span className="block text-xs font-bold uppercase opacity-75 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-purple-400" /> Address
              </span>
              {matchedBooking.address}
            </div>

            <div
              className={`p-3.5 rounded-2xl border ${
                isDark
                  ? "bg-[#090514] border-purple-400/25"
                  : "bg-purple-50 border-purple-200"
              }`}
            >
              <span className="block text-xs font-bold uppercase opacity-75">
                Charges
              </span>
              PKR {Number(matchedBooking.price || 0).toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-purple-400/30 h-60">
            <iframe
              title="Booking Google Map"
              src={mapEmbedSrc}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {matchedBooking.mapsLink && (
            <div className="flex justify-end">
              <a
                href={matchedBooking.mapsLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-400 hover:underline"
              >
                Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}