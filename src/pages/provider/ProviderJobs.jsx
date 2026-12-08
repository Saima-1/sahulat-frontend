import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  ExternalLink,
} from "lucide-react";

const STATUS_BADGE = {
  Pending: "bg-amber-500/20 text-amber-300 border-amber-400/40",
  Confirmed: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  Completed: "bg-purple-500/20 text-purple-300 border-purple-400/40",
};

export default function ProviderJobs({ theme = "dark", user = null }) {
  const isDark = theme === "dark";
  const [bookings, setBookings] = useState([]);

  const providerSpecialty = user?.providerProfile?.specialty || "";

  const loadBookings = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      if (!Array.isArray(saved)) {
        setBookings([]);
        return;
      }

      const filtered = saved.filter((b) => {
        if (!providerSpecialty) return true;
        return (
          (b.serviceName || "").toLowerCase() ===
          providerSpecialty.toLowerCase()
        );
      });

      setBookings(filtered);
    } catch {
      setBookings([]);
    }
  };

  useEffect(() => {
    loadBookings();
    const onStorageChange = () => loadBookings();
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, [providerSpecialty]);

  const handleConfirmJob = async (bookingId) => {
    try {
      const allSaved = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      const updatedAll = Array.isArray(allSaved)
        ? allSaved.map((item) =>
            item.id === bookingId ? { ...item, status: "Confirmed" } : item
          )
        : [];

      localStorage.setItem("sahulat_bookings", JSON.stringify(updatedAll));
      loadBookings();

      await Swal.fire({
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
        confirmButtonColor: "#7c3aed",
        icon: "success",
        title: "Booking Confirmed",
        text: "Customer booking status ab Confirmed ho gaya hai.",
      });
    } catch {
      // ignore error
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            className={`text-2xl sm:text-3xl font-black ${
              isDark ? "text-white" : "text-slate-950"
            }`}
          >
            Provider Jobs Workspace
          </h1>
          <p
            className={`text-sm mt-1 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {providerSpecialty
              ? `Showing requests for specialty: ${providerSpecialty}`
              : "All incoming customer service requests"}
          </p>
        </div>

        {user?.id && (
          <span className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-purple-600/20 border border-purple-400/30 text-purple-300">
            ID: {user.id}
          </span>
        )}
      </div>

      {bookings.length === 0 ? (
        <div
          className={`rounded-2xl p-8 text-center border ${
            isDark
              ? "bg-[#120924] border-purple-500/25 text-slate-300"
              : "bg-white border-purple-200 text-slate-700"
          }`}
        >
          <Briefcase className="w-8 h-8 mx-auto mb-2 text-purple-400" />
          <p className="font-bold">Abhi koi matching job request nahi hai.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((job) => {
            const badgeStyle =
              STATUS_BADGE[job.status] || STATUS_BADGE.Pending;

            return (
              <div
                key={job.id}
                className={`rounded-2xl p-5 border space-y-4 ${
                  isDark
                    ? "bg-[#120924] border-purple-500/25 text-slate-100"
                    : "bg-white border-purple-200 text-slate-900"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold text-purple-400">
                      {job.trackingId || job.id}
                    </span>
                    <h2 className="text-lg font-black">{job.serviceName}</h2>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border ${badgeStyle}`}
                  >
                    {job.status || "Pending"}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs sm:text-sm">
                  <p className="flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{job.customerName || "Customer"}</span>
                  </p>
                  {job.customerContact && (
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-purple-400 shrink-0" />
                      <span>{job.customerContact}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{job.address || "Location not provided"}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{job.createdAt || "Just now"}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-purple-500/20">
                  {job.mapsLink ? (
                    <a
                      href={job.mapsLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-400 hover:underline"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Open Map
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-xs opacity-60">No GPS link</span>
                  )}

                  {job.status !== "Confirmed" && (
                    <button
                      type="button"
                      onClick={() => handleConfirmJob(job.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:opacity-95 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Accept & Confirm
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