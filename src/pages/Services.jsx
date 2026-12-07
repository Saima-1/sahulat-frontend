import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Search,
  Sparkles,
  Star,
  Clock,
  CheckCircle2,
  ArrowRight,
  MapPin,
  LocateFixed,
  ExternalLink,
} from "lucide-react";

const DUMMY_SERVICES = [
  {
    id: "srv-home-cleaner",
    name: "Home Cleaner",
    category: "Cleaning",
    price: 2500,
    duration: "3 hrs",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80",
    description:
      "Deep room dusting, floor mopping, kitchen degreasing, and bathroom sanitization.",
  },
  {
    id: "srv-plumber",
    name: "Plumber",
    category: "Maintenance",
    price: 1800,
    duration: "1.5 hrs",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",
    description:
      "Pipe leakage repair, tap & mixer fitting, drain unblocking, and motor checkup.",
  },
  {
    id: "srv-nurse",
    name: "Home Nurse",
    category: "Healthcare",
    price: 3500,
    duration: "6 hrs",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
    description:
      "Certified home care nurse for elderly support, vitals monitoring, and post-care help.",
  },
  {
    id: "srv-carpenter",
    name: "Carpenter",
    category: "Woodwork",
    price: 2000,
    duration: "2 hrs",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
    description:
      "Door lock alignment, cabinet hinges, wardrobe repair, and custom wood fittings.",
  },
  {
    id: "srv-electrician",
    name: "Electrician",
    category: "Maintenance",
    price: 1700,
    duration: "1.5 hrs",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80",
    description:
      "Breaker tripping fix, switchboard wiring, UPS/inverter setup, and light installation.",
  },
  {
    id: "srv-ac-tech",
    name: "AC Technician",
    category: "Appliances",
    price: 2800,
    duration: "2 hrs",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80",
    description:
      "Split & window AC servicing, gas refilling, cooling inspection, and indoor wash.",
  },
  {
    id: "srv-painter",
    name: "Painter",
    category: "Home Upgrade",
    price: 4500,
    duration: "1 day",
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80",
    description:
      "Wall touch-ups, emulsion & weather-shield coating, crack filling, and neat finish.",
  },
  {
    id: "srv-babysitter",
    name: "Babysitter / Nanny",
    category: "Healthcare",
    price: 3000,
    duration: "5 hrs",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=900&q=80",
    description:
      "Trustworthy child supervision, meal & play routine assistance, and safe care.",
  },
  {
    id: "srv-pest-control",
    name: "Pest Control",
    category: "Cleaning",
    price: 3200,
    duration: "2 hrs",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80",
    description:
      "Odorless treatment for cockroaches, ants, termites, and mosquitoes across home.",
  },
  {
    id: "srv-movers",
    name: "Movers & Packers",
    category: "Relocation",
    price: 8500,
    duration: "4 hrs",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1600518464441-915fad3bd965?auto=format&fit=crop&w=900&q=80",
    description:
      "Bubble wrapping, carton packing, loading/unloading, and safe local shifting.",
  },
  {
    id: "srv-gardener",
    name: "Gardener",
    category: "Outdoor",
    price: 1600,
    duration: "2 hrs",
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
    description:
      "Lawn trimming, plant pruning, soil nutrition, and terrace/balcony plant care.",
  },
  {
    id: "srv-appliance",
    name: "Appliance Repair",
    category: "Appliances",
    price: 2200,
    duration: "1.5 hrs",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80",
    description:
      "Washing machine, fridge, microwave, and geyser diagnostics and parts replacement.",
  },
];

const generateTrackingId = () => {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `TRK-${randomDigits}`;
};

const buildGoogleMapsEmbedUrl = (address, coords) => {
  if (coords?.lat && coords?.lng) {
    return `https://www.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`;
  }
  const q = encodeURIComponent(address || "Karachi, Pakistan");
  return `https://www.google.com/maps?q=${q}&z=14&output=embed`;
};

const buildGoogleMapsShareUrl = (address, coords) => {
  if (coords?.lat && coords?.lng) {
    return `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address || "Karachi, Pakistan"
  )}`;
};

export default function Services({ theme = "dark", user = null }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [bookingService, setBookingService] = useState(null);
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState(null);
  const [shareCurrentLocation, setShareCurrentLocation] = useState(true);
  const [locating, setLocating] = useState(false);

  const isDark = theme === "dark";

  const categories = useMemo(() => {
    const unique = Array.from(new Set(DUMMY_SERVICES.map((s) => s.category)));
    return ["All", ...unique];
  }, []);

  const filteredServices = useMemo(() => {
    return DUMMY_SERVICES.filter((srv) => {
      const matchesCat =
        selectedCategory === "All" || srv.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        srv.category.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory]);

  const openBookingModal = (service) => {
    setBookingService(service);
    setAddress("");
    setCoords(null);
    setShareCurrentLocation(true);
  };

  const handleFetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire({
        icon: "error",
        title: "GPS Not Supported",
        text: "Aapka browser current location support nahi karta.",
        confirmButtonColor: "#7c3aed",
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setShareCurrentLocation(true);

        let resolvedAddress = `Current GPS Location (${lat}, ${lng})`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          if (res.ok) {
            const data = await res.json();
            if (data?.display_name) {
              resolvedAddress = data.display_name;
            }
          }
        } catch {
          // fallback to lat/lng text
        }

        setAddress(resolvedAddress);
        setLocating(false);
      },
      () => {
        setLocating(false);
        Swal.fire({
          icon: "warning",
          title: "Location Permission Needed",
          text: "Current location share karne ke liye browser location permission allow karein ya address manually likhein.",
          confirmButtonColor: "#7c3aed",
          background: isDark ? "#120924" : "#ffffff",
          color: isDark ? "#f8fafc" : "#0f172a",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingService) return;

    const finalAddress = address.trim();
    if (!finalAddress && !coords) {
      Swal.fire({
        icon: "warning",
        title: "Address or Current Location Required",
        text: "Provider ko address batane ke liye address likhein ya Use Current Location dabayein.",
        confirmButtonColor: "#7c3aed",
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
      });
      return;
    }

    const trackingId = generateTrackingId();
    const bookingId = `BK-${Date.now().toString().slice(-6)}`;
    const mapsLink = buildGoogleMapsShareUrl(finalAddress, coords);

    const newBooking = {
      id: bookingId,
      trackingId,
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
      // Important: stays "Pending" until Provider explicitly accepts!
      status: "Pending",
      createdAt: new Date().toLocaleString(),
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      const updatedList = Array.isArray(existing)
        ? [newBooking, ...existing]
        : [newBooking];
      localStorage.setItem("sahulat_bookings", JSON.stringify(updatedList));
      localStorage.setItem("sahulat_latest_tracking_id", trackingId);
    } catch {
      localStorage.setItem("sahulat_bookings", JSON.stringify([newBooking]));
      localStorage.setItem("sahulat_latest_tracking_id", trackingId);
    }

    setBookingService(null);

    const nextAction = await Swal.fire({
      icon: "info",
      title: "Booking Sent (Pending Provider Acceptance)",
      html: `
        <div style="text-align:left; font-size:14px; line-height:1.7;">
          <p><strong>Service:</strong> ${bookingService.name}</p>
          <p><strong>Status:</strong> <span style="color:#f59e0b; font-weight:800;">Pending</span> (Provider accept karne ke baad Confirmed hoga)</p>
          <p><strong>Tracking ID:</strong> <span style="color:#a855f7; font-weight:800;">${trackingId}</span></p>
          <p><strong>Address:</strong> ${newBooking.address}</p>
          <p><strong>Current Location Shared:</strong> ${
            newBooking.locationSharedWithProvider ? "Yes (Live GPS)" : "Address Shared"
          }</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Open My Bookings",
      cancelButtonText: "Track Booking",
      confirmButtonColor: "#7c3aed",
      cancelButtonColor: "#4f46e5",
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
    });

    if (nextAction.isConfirmed) {
      navigate("/my-bookings");
    } else if (nextAction.dismiss === Swal.DismissReason.cancel) {
      navigate(`/track?id=${encodeURIComponent(trackingId)}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/15 text-white mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          All Home & Care Services
        </span>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
          Explore Our Services
        </h1>
        <p className="text-sm sm:text-base font-medium text-purple-100 mt-1.5 max-w-2xl leading-relaxed">
          Booking provider ke accept karne ke baad <strong>Confirmed</strong>
          hoti hai. Address mein Google Map aur Current Location share karne ka
          option bhi maujood hai.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
              isDark ? "text-purple-300" : "text-purple-800"
            }`}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plumber, cleaner, nurse, carpenter..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-sm font-medium outline-none border transition-all duration-200 focus:ring-2 focus:ring-purple-500 ${
              isDark
                ? "bg-[#120924] border-purple-400/35 text-white placeholder:text-slate-400"
                : "bg-white border-purple-300 text-slate-950 placeholder:text-slate-500"
            }`}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-700/35"
                    : isDark
                    ? "bg-[#160b2e] text-slate-100 border border-purple-400/25 hover:bg-purple-900/50"
                    : "bg-white text-slate-900 border border-purple-300 hover:bg-purple-50"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            className={`group rounded-3xl overflow-hidden border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${
              isDark
                ? "bg-[#120924] border-purple-400/25 text-slate-100 hover:border-purple-400/60 hover:shadow-2xl hover:shadow-purple-950/60"
                : "bg-white border-purple-200 text-slate-900 hover:border-purple-500 hover:shadow-xl hover:shadow-purple-200/60"
            }`}
          >
            <div>
              <div className="relative h-48 overflow-hidden">
                <img
                  src={service.image}
                  alt={service.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold bg-black/80 text-white border border-purple-400/40">
                  {service.category}
                </span>
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-purple-700 text-white">
                  <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  {service.rating}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2
                    className={`text-lg font-extrabold tracking-tight ${
                      isDark ? "text-white" : "text-slate-950"
                    }`}
                  >
                    {service.name}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isDark ? "text-purple-300" : "text-purple-800"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {service.duration}
                  </span>
                </div>

                <p
                  className={`text-sm font-medium leading-relaxed ${
                    isDark ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  {service.description}
                </p>
              </div>
            </div>

            <div
              className={`px-5 py-4 border-t flex items-center justify-between ${
                isDark
                  ? "border-purple-400/20 bg-[#180c30]"
                  : "border-purple-200 bg-purple-50/70"
              }`}
            >
              <div>
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  Starting From
                </p>
                <p
                  className={`text-base font-black ${
                    isDark ? "text-purple-300" : "text-purple-900"
                  }`}
                >
                  PKR {service.price.toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => openBookingModal(service)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-purple-700/30 hover:shadow-purple-600/50 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                Book Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal with Google Map + Current Location Share */}
      {bookingService && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleConfirmBooking}
            className={`w-full max-w-2xl rounded-3xl p-6 sm:p-7 border space-y-5 my-8 ${
              isDark
                ? "bg-[#120924] border-purple-400/35 text-white shadow-2xl"
                : "bg-white border-purple-300 text-slate-950 shadow-2xl"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-purple-400">
                  Service Booking & Location
                </span>
                <h2 className="text-xl sm:text-2xl font-black">
                  Book {bookingService.name}
                </h2>
                <p
                  className={`text-xs font-medium mt-0.5 ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  Provider accept karne ke baad status{" "}
                  <strong>Confirmed</strong> hoga.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingService(null)}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-rose-600 text-white"
              >
                Close
              </button>
            </div>

            {/* Address Input + Current Location Button */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-purple-400" />
                  Service Address *
                </label>

                <button
                  type="button"
                  onClick={handleFetchCurrentLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow hover:opacity-95 disabled:opacity-60 transition"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  {locating ? "Fetching Location..." : "Use Current Location"}
                </button>
              </div>

              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Apna house/flat/street address likhein ya Use Current Location dabayein"
                className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none focus:ring-2 focus:ring-purple-500 ${
                  isDark
                    ? "bg-[#090514] border-purple-400/35 text-white placeholder:text-slate-400"
                    : "bg-purple-50/40 border-purple-300 text-slate-950 placeholder:text-slate-500"
                }`}
              />

              {/* Option to Share Current Location with Provider */}
              <label
                className={`flex items-center justify-between gap-3 p-3 rounded-2xl border cursor-pointer ${
                  isDark
                    ? "bg-[#0a0516] border-purple-400/25"
                    : "bg-purple-50 border-purple-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={shareCurrentLocation}
                    onChange={(e) => setShareCurrentLocation(e.target.checked)}
                    className="w-4 h-4 accent-purple-600"
                  />
                  <div>
                    <span className="text-xs sm:text-sm font-extrabold block">
                      Share Current Location with Provider
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {coords
                        ? `GPS Captured: ${coords.lat}, ${coords.lng}`
                        : "Current location button dabayein ya address ka Google Map dekhein"}
                    </span>
                  </div>
                </div>

                <a
                  href={buildGoogleMapsShareUrl(address, coords)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-purple-400 hover:underline shrink-0"
                >
                  Google Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </label>
            </div>

            {/* Embedded Google Map Preview */}
            <div className="rounded-2xl overflow-hidden border border-purple-400/30 h-52">
              <iframe
                title="Google Map Location Preview"
                src={buildGoogleMapsEmbedUrl(address, coords)}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div>
                <span className="text-xs font-bold opacity-75 block">
                  Estimated Charges
                </span>
                <span className="text-lg font-black text-purple-400">
                  PKR {bookingService.price.toLocaleString()}
                </span>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-2xl text-sm font-extrabold bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-xl hover:opacity-95 transition"
              >
                Submit Booking (Pending Provider)
              </button>
            </div>
          </form>
        </div>
      )}

      {filteredServices.length === 0 && (
        <div
          className={`text-center py-12 rounded-3xl border ${
            isDark
              ? "bg-[#120924] border-purple-400/25 text-slate-100"
              : "bg-white border-purple-200 text-slate-900"
          }`}
        >
          <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-purple-500" />
          <p className="font-bold">Koi matching service nahi mili.</p>
          <p
            className={`text-sm mt-1 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Search keyword ya category change karke dekhein.
          </p>
        </div>
      )}
    </div>
  );
}