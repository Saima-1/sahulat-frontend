import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  Navigation,
  X,
  CalendarCheck,
} from "lucide-react";

const SERVICES_LIST = [
  {
    id: "srv-cleaner",
    name: "Home Cleaner",
    category: "Cleaning",
    price: 2500,
    duration: "2 - 3 hrs",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80",
    description: "Deep cleaning for rooms, kitchen, and bathrooms.",
  },
  {
    id: "srv-plumber",
    name: "Plumber",
    category: "Maintenance",
    price: 1800,
    duration: "1 - 2 hrs",
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",
    description: "Leak repair, pipe fitting, sink and water pump maintenance.",
  },
  {
    id: "srv-nurse",
    name: "Home Nurse",
    category: "Healthcare",
    price: 3500,
    duration: "Per Shift",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
    description: "Compassionate home care, vitals check, and elderly assistance.",
  },
  {
    id: "srv-carpenter",
    name: "Carpenter",
    category: "Woodwork",
    price: 2200,
    duration: "2 hrs",
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
    description: "Door alignment, cabinet repair, and custom woodwork.",
  },
  {
    id: "srv-electrician",
    name: "Electrician",
    category: "Electrical",
    price: 1700,
    duration: "1 - 2 hrs",
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80",
    description: "Wiring faults, switchboards, UPS/inverter and breaker checks.",
  },
  {
    id: "srv-ac",
    name: "AC Technician",
    category: "Cooling",
    price: 2600,
    duration: "1 - 2 hrs",
    image:
      "https://images.unsplash.com/photo-1631545806609-410044b9a69d?auto=format&fit=crop&w=900&q=80",
    description: "AC servicing, gas top-up, and cooling performance tuning.",
  },
];

export default function Services({ theme = "dark", user = null }) {
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [bookingService, setBookingService] = useState(null);
  const [address, setAddress] = useState("");
  const [shareCurrentLocation, setShareCurrentLocation] = useState(true);
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);

  const categories = [
    "All",
    "Cleaning",
    "Maintenance",
    "Healthcare",
    "Woodwork",
    "Electrical",
    "Cooling",
  ];

  const filteredServices =
    selectedCategory === "All"
      ? SERVICES_LIST
      : SERVICES_LIST.filter((s) => s.category === selectedCategory);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire({
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
        confirmButtonColor: "#7c3aed",
        icon: "error",
        title: "GPS Unavailable",
        text: "Aapka browser current location support nahi karta.",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setShareCurrentLocation(true);
        if (!address.trim()) {
          setAddress(`Lat ${lat}, Lng ${lng}`);
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
        Swal.fire({
          background: isDark ? "#120924" : "#ffffff",
          color: isDark ? "#f8fafc" : "#0f172a",
          confirmButtonColor: "#7c3aed",
          icon: "warning",
          title: "Location Permission Needed",
          text: "Live location share karne ke liye location permission allow karein ya address likhein.",
        });
      }
    );
  };

  const openBookingModal = (service) => {
    setBookingService(service);
    setAddress("");
    setCoords(null);
    setShareCurrentLocation(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingService) return;

    const finalAddress = address.trim();
    if (!finalAddress && !coords) {
      Swal.fire({
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
        confirmButtonColor: "#7c3aed",
        icon: "warning",
        title: "Address or GPS Required",
        text: "Service address darj karein ya Use Current Location par click karein.",
      });
      return;
    }

    const ownerKey =
      user?.ownerKey ||
      `customer::${(user?.authValue || "guest").toLowerCase()}::${
        user?.id || "guest"
      }`;

    const bookingId = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
    const trackingId = `TRK-${Math.floor(100000 + Math.random() * 900000)}`;
    const mapsLink = coords
      ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}`
      : finalAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          finalAddress
        )}`
      : "";

    const newBooking = {
      id: bookingId,
      trackingId,
      customerOwnerKey: ownerKey,
      serviceId: bookingService.id,
      serviceName: bookingService.name,
      category: bookingService.category,
      image: bookingService.image,
      duration: bookingService.duration,
      price: bookingService.price,
      address: finalAddress || `GPS (${coords.lat}, ${coords.lng})`,
      coordinates: coords,
      locationSharedWithProvider: Boolean(shareCurrentLocation && coords),
      mapsLink,
      customerName: user?.name || "Sahulat Customer",
      customerContact: user?.authValue || user?.email || user?.phone || "",
      status: "Pending",
      createdAt: new Date().toLocaleString(),
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      const updated = Array.isArray(existing)
        ? [newBooking, ...existing]
        : [newBooking];
      localStorage.setItem("sahulat_bookings", JSON.stringify(updated));
      localStorage.setItem("sahulat_latest_tracking_id", trackingId);
    } catch {
      // ignore storage error
    }

    setBookingService(null);

    const res = await Swal.fire({
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
      confirmButtonColor: "#7c3aed",
      cancelButtonColor: isDark ? "#312e81" : "#64748b",
      icon: "success",
      title: "Booking Placed (Pending)",
      html: `
        <div style="text-align:left; font-size:14px; line-height:1.7;">
          <p><strong>Service:</strong> ${newBooking.serviceName}</p>
          <p><strong>Tracking ID:</strong> <span style="color:#a855f7; font-weight:800;">${trackingId}</span></p>
          <p><strong>Status:</strong> Pending (Provider confirmation required)</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "My Bookings",
      cancelButtonText: "Stay Here",
    });

    if (res.isConfirmed) {
      navigate("/bookings");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            Sahulat Services
          </span>
          <h1
            className={`text-2xl sm:text-3xl font-black mt-1 ${
              isDark ? "text-white" : "text-slate-950"
            }`}
          >
            Home & Care Services
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                  active
                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow"
                    : isDark
                    ? "bg-[#120924] text-slate-300 border border-purple-500/25 hover:text-white"
                    : "bg-white text-slate-800 border border-purple-200 hover:bg-purple-50"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredServices.map((srv) => (
          <div
            key={srv.id}
            className={`rounded-2xl overflow-hidden border flex flex-col justify-between transition hover:scale-[1.01] ${
              isDark
                ? "bg-[#120924] border-purple-500/25 text-slate-100"
                : "bg-white border-purple-200 text-slate-900"
            }`}
          >
            <div>
              <div className="h-44 w-full overflow-hidden">
                <img
                  src={srv.image}
                  alt={srv.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-400">
                    {srv.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold opacity-80">
                    <Clock className="w-3.5 h-3.5 text-purple-400" />
                    {srv.duration}
                  </span>
                </div>
                <h2 className="text-lg font-black">{srv.name}</h2>
                <p className="text-xs sm:text-sm opacity-80">{srv.description}</p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-3 border-t border-purple-500/15 flex items-center justify-between gap-3">
              <div>
                <span className="text-[11px] uppercase font-bold opacity-70 block">
                  Starting From
                </span>
                <span className="text-base font-black text-purple-400">
                  PKR {srv.price.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openBookingModal(srv)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow hover:opacity-95 transition"
              >
                <CalendarCheck className="w-4 h-4" />
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal */}
      {bookingService && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-lg rounded-3xl p-6 border space-y-5 ${
              isDark
                ? "bg-[#120924] border-purple-500/35 text-white"
                : "bg-white border-purple-200 text-slate-950"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold text-purple-400 uppercase">
                  New Booking
                </span>
                <h3 className="text-xl font-black">{bookingService.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingService(null)}
                className="p-2 rounded-xl hover:bg-purple-500/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5">
                  Service Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Street / Area"
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-purple-500 ${
                    isDark
                      ? "bg-[#090512] border-purple-500/30 text-white"
                      : "bg-purple-50/40 border-purple-200 text-slate-950"
                  }`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-purple-600/20 border border-purple-400/40 text-purple-300 hover:bg-purple-600/30 transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {locating ? "Fetching GPS..." : "Use Current Location"}
                </button>

                {coords && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {coords.lat}, {coords.lng}
                  </span>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareCurrentLocation}
                  onChange={(e) => setShareCurrentLocation(e.target.checked)}
                  className="rounded accent-purple-600"
                />
                <span>Share live GPS location with assigned provider</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingService(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold border border-purple-400/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow"
                >
                  <MapPin className="w-4 h-4" />
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}