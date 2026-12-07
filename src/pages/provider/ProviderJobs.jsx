import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  User,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  IdCard,
  BadgeCheck,
  Navigation,
} from "lucide-react";

const DEFAULT_JOBS = [
  {
    id: "JOB-101",
    trackingId: "TRK-101201",
    serviceName: "Home Cleaner",
    customerName: "Ayesha Khan",
    address: "Block 6, Gulshan-e-Iqbal, Karachi",
    coordinates: null,
    locationSharedWithProvider: false,
    mapsLink:
      "https://www.google.com/maps/search/?api=1&query=Block%206%2C%20Gulshan-e-Iqbal%2C%20Karachi",
    date: "2026-12-08",
    time: "10:00 AM",
    price: 2500,
    status: "Pending",
  },
];

export default function ProviderJobs({ theme = "dark", user = null }) {
  const isDark = theme === "dark";
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    try {
      const savedCustomerBookings = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      const formattedCustomerJobs = Array.isArray(savedCustomerBookings)
        ? savedCustomerBookings.map((b) => ({
            id: b.id,
            trackingId: b.trackingId,
            serviceName: b.serviceName,
            customerName: b.customerName || "Customer",
            address: b.address || "Karachi",
            coordinates: b.coordinates || null,
            locationSharedWithProvider: Boolean(b.locationSharedWithProvider),
            mapsLink:
              b.mapsLink ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                b.address || "Karachi"
              )}`,
            date: b.createdAt || "Today",
            time: b.duration || "ASAP",
            price: b.price || 0,
            status: b.status || "Pending",
          }))
        : [];

      setJobs([...formattedCustomerJobs, ...DEFAULT_JOBS]);
    } catch {
      setJobs(DEFAULT_JOBS);
    }
  }, []);

  const syncBookingStatusToStorage = (jobId, trackingId, nextStatus) => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      if (Array.isArray(saved)) {
        const updated = saved.map((b) =>
          b.id === jobId || (trackingId && b.trackingId === trackingId)
            ? { ...b, status: nextStatus }
            : b
        );
        localStorage.setItem("sahulat_bookings", JSON.stringify(updated));
      }
    } catch {
      // ignore storage error
    }
  };

  const swalTheme = {
    background: isDark ? "#120924" : "#ffffff",
    color: isDark ? "#ffffff" : "#0f172a",
    confirmButtonColor: "#7c3aed",
    cancelButtonColor: isDark ? "#312e81" : "#64748b",
  };

  // Provider accept karega tabhi booking "Confirmed" hogi
  const handleStatusChange = async (job, nextAction) => {
    const finalStatus =
      nextAction === "Accept"
        ? "Confirmed"
        : nextAction === "Reject"
        ? "Rejected"
        : "Completed";

    const res = await Swal.fire({
      ...swalTheme,
      icon: nextAction === "Reject" ? "warning" : "question",
      title: `${nextAction} Booking ${job.trackingId || job.id}?`,
      text:
        nextAction === "Accept"
          ? `Accept karne ke baad is booking ka status "Confirmed" ho jayega.`
          : `${job.serviceName} (${job.customerName}) ka status "${finalStatus}" set karein?`,
      showCancelButton: true,
      confirmButtonText: `Haan, ${nextAction}`,
      cancelButtonText: "Cancel",
    });

    if (res.isConfirmed) {
      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id ? { ...item, status: finalStatus } : item
        )
      );
      syncBookingStatusToStorage(job.id, job.trackingId, finalStatus);

      Swal.fire({
        ...swalTheme,
        icon: "success",
        title:
          finalStatus === "Confirmed"
            ? "Booking Confirmed!"
            : `Status: ${finalStatus}`,
        timer: 1400,
        showConfirmButton: false,
      });
    }
  };

  const visibleJobs =
    filter === "All" ? jobs : jobs.filter((j) => j.status === filter);

  const getStatusBadge = (status) => {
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
      {/* Header Banner */}
      <div className="rounded-3xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/15 text-white mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Provider Workspace
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          Provider Jobs & Approvals
        </h1>
        <p className="text-sm font-medium text-purple-100 mt-1">
          Customer ki Pending bookings yahan aati hain. Aapke{" "}
          <strong>Accept</strong> karne par booking <strong>Confirmed</strong>
          hoti hai.
        </p>
      </div>

      {/* Provider Profile Summary Card */}
      {user?.providerProfile && (
        <div
          className={`rounded-3xl p-5 sm:p-6 border transition-all ${
            isDark
              ? "bg-[#130926] border-purple-400/35 text-white shadow-lg shadow-black/40"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <BadgeCheck
                className={`w-5 h-5 ${
                  isDark ? "text-purple-300" : "text-purple-800"
                }`}
              />
              <h2 className="text-base sm:text-lg font-extrabold">
                Verified Provider Profile — {user.providerProfile.specialty}
              </h2>
            </div>
            <span
              className={`text-xs font-extrabold px-3 py-1 rounded-full border ${
                isDark
                  ? "bg-purple-800/50 text-purple-100 border-purple-400/40"
                  : "bg-purple-100 text-purple-950 border-purple-300"
              }`}
            >
              {user.providerProfile.verificationStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm font-semibold">
            <div
              className={`p-3 rounded-2xl border ${
                isDark
                  ? "bg-[#0a0516] border-purple-400/25 text-white"
                  : "bg-purple-50 border-purple-200 text-slate-950"
              }`}
            >
              <span className="block text-[11px] uppercase font-bold text-purple-400">
                Experience & City
              </span>
              {user.providerProfile.experienceYears} Years •{" "}
              {user.providerProfile.city}
            </div>
            <div
              className={`p-3 rounded-2xl border ${
                isDark
                  ? "bg-[#0a0516] border-purple-400/25 text-white"
                  : "bg-purple-50 border-purple-200 text-slate-950"
              }`}
            >
              <span className="block text-[11px] uppercase font-bold text-purple-400">
                CNIC Number
              </span>
              {user.providerProfile.cnicNumber}
            </div>
            <div
              className={`p-3 rounded-2xl border flex items-center gap-2 ${
                isDark
                  ? "bg-[#0a0516] border-purple-400/25 text-white"
                  : "bg-purple-50 border-purple-200 text-slate-950"
              }`}
            >
              <FileText className="w-4 h-4 shrink-0 text-purple-400" />
              <span className="truncate">
                CV: {user.providerProfile.cvFileName}
              </span>
            </div>
            <div
              className={`p-3 rounded-2xl border flex items-center gap-2 ${
                isDark
                  ? "bg-[#0a0516] border-purple-400/25 text-white"
                  : "bg-purple-50 border-purple-200 text-slate-950"
              }`}
            >
              <IdCard className="w-4 h-4 shrink-0 text-purple-400" />
              <span className="truncate">
                CNIC: {user.providerProfile.cnicFileName}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", "Pending", "Confirmed", "Completed", "Rejected"].map(
          (tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                  active
                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-700/35"
                    : isDark
                    ? "bg-[#150a2b] text-white border border-purple-400/30 hover:bg-purple-900/50"
                    : "bg-white text-slate-900 border border-purple-300 hover:bg-purple-50"
                }`}
              >
                {tab}
              </button>
            );
          }
        )}
      </div>

      {/* Jobs List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleJobs.map((job) => (
          <div
            key={job.id}
            className={`rounded-3xl p-5 sm:p-6 border flex flex-col justify-between gap-4 transition-all duration-300 ${
              isDark
                ? "bg-[#130926] border-purple-400/30 text-white shadow-xl shadow-black/40"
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
                    {job.trackingId || job.id}
                  </span>
                  <h3 className="text-lg font-black flex items-center gap-2 mt-0.5">
                    <Briefcase className="w-4 h-4 text-purple-400" />
                    {job.serviceName}
                  </h3>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusBadge(
                    job.status
                  )}`}
                >
                  {job.status}
                </span>
              </div>

              <div className="space-y-2 text-sm font-semibold">
                <p className="flex items-center gap-2">
                  <User className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Customer: {job.customerName}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>{job.address}</span>
                </p>

                {job.locationSharedWithProvider && job.coordinates && (
                  <p className="text-xs font-bold text-purple-400">
                    Current GPS Shared: {job.coordinates.lat},{" "}
                    {job.coordinates.lng}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    {job.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-purple-400" />
                    {job.time}
                  </span>
                </div>
              </div>
            </div>

            <div
              className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                isDark ? "border-purple-400/25" : "border-purple-200"
              }`}
            >
              <div>
                <span className="block text-[11px] font-bold uppercase opacity-75">
                  Job Payout
                </span>
                <span className="text-lg font-black text-purple-400">
                  PKR {Number(job.price || 0).toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {job.mapsLink && (
                  <a
                    href={job.mapsLink}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                      isDark
                        ? "bg-[#090514] text-purple-200 border-purple-400/35 hover:bg-purple-900/40"
                        : "bg-purple-50 text-purple-950 border-purple-300 hover:bg-purple-100"
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Map
                  </a>
                )}

                {job.status === "Pending" && (
                  <>
                    <button
                      onClick={() => handleStatusChange(job, "Accept")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow hover:opacity-95 active:scale-95 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleStatusChange(job, "Reject")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-rose-600 text-white shadow hover:bg-rose-700 active:scale-95 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </>
                )}

                {job.status === "Confirmed" && (
                  <button
                    onClick={() => handleStatusChange(job, "Complete")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 text-white shadow hover:bg-emerald-700 active:scale-95 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}