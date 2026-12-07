import React, { useState } from "react";
import Swal from "sweetalert2";
import { CalendarCheck, Clock, Sparkles, Save } from "lucide-react";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function ProviderAvailability({ theme = "dark" }) {
  const isDark = theme === "dark";
  const [schedule, setSchedule] = useState(
    DAYS.map((day) => ({
      day,
      enabled: day !== "Sunday",
      startTime: "09:00",
      endTime: "18:00",
    }))
  );

  const toggleDay = (idx) => {
    setSchedule((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, enabled: !item.enabled } : item
      )
    );
  };

  const updateTime = (idx, field, value) => {
    setSchedule((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = () => {
    Swal.fire({
      icon: "success",
      title: "Availability Saved!",
      text: "Aapka weekly provider schedule update ho gaya hai.",
      confirmButtonColor: "#7c3aed",
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#ffffff" : "#0f172a",
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/15 text-white mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Schedule Management
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          Provider Availability
        </h1>
        <p className="text-sm font-medium text-purple-100 mt-1">
          Apne working days aur timing set karein taake customers usi waqt
          booking kar sakein.
        </p>
      </div>

      <div
        className={`rounded-3xl p-5 sm:p-7 border space-y-4 ${
          isDark
            ? "bg-[#130926] border-purple-400/30 text-white shadow-xl"
            : "bg-white border-purple-300 text-slate-950 shadow-md"
        }`}
      >
        {schedule.map((slot, idx) => (
          <div
            key={slot.day}
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isDark
                ? "bg-[#0a0516] border-purple-400/25 text-white"
                : "bg-purple-50/70 border-purple-200 text-slate-950"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={slot.enabled}
                onChange={() => toggleDay(idx)}
                className="w-4 h-4 accent-purple-600 cursor-pointer"
              />
              <span className="font-extrabold text-sm sm:text-base flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-purple-400" />
                {slot.day}
              </span>
            </div>

            {slot.enabled ? (
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold">
                <Clock className="w-4 h-4 text-purple-400" />
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateTime(idx, "startTime", e.target.value)}
                  className={`px-3 py-1.5 rounded-xl border font-bold ${
                    isDark
                      ? "bg-[#150a2b] border-purple-400/35 text-white"
                      : "bg-white border-purple-300 text-slate-950"
                  }`}
                />
                <span>to</span>
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateTime(idx, "endTime", e.target.value)}
                  className={`px-3 py-1.5 rounded-xl border font-bold ${
                    isDark
                      ? "bg-[#150a2b] border-purple-400/35 text-white"
                      : "bg-white border-purple-300 text-slate-950"
                  }`}
                />
              </div>
            ) : (
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                  isDark
                    ? "bg-rose-500/20 text-rose-200"
                    : "bg-rose-100 text-rose-900"
                }`}
              >
                Off Day
              </span>
            )}
          </div>
        ))}

        <button
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-2xl text-sm font-extrabold bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-purple-700/40 hover:scale-[1.01] active:scale-95 transition"
        >
          <Save className="w-4 h-4" />
          Save Weekly Availability
        </button>
      </div>
    </div>
  );
}