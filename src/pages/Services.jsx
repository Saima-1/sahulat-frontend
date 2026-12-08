import React, { useEffect, useState } from "react";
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
  Languages,
} from "lucide-react";

const TRANSLATIONS = {
  en: {
    badge: "Sahulat Services",
    heading: "Home & Care Services",
    all: "All",
    startingFrom: "Starting From",
    bookNow: "Book Now",
    newBooking: "New Booking",
    serviceAddress: "Service Address",
    addressPlaceholder: "House / Street / Area",
    useCurrentLocation: "Use Current Location",
    fetchingGps: "Fetching GPS...",
    shareLiveGps: "Share live GPS location with assigned provider",
    cancel: "Cancel",
    confirmBooking: "Confirm Booking",
    gpsUnavailable: "GPS Unavailable",
    gpsUnavailableText: "Your browser does not support current location.",
    locationNeededTitle: "Location Permission Needed",
    locationNeededText:
      "Allow location permission to share live GPS or enter an address.",
    addressRequiredTitle: "Address or GPS Required",
    addressRequiredText:
      "Please enter a service address or click Use Current Location.",
    bookingPlacedTitle: "Booking Placed (Pending)",
    serviceLabel: "Service",
    trackingIdLabel: "Tracking ID",
    statusLabel: "Status",
    statusPendingText: "Pending (Provider confirmation required)",
    myBookingsBtn: "My Bookings",
    stayHereBtn: "Stay Here",
    defaultCustomerName: "Sahulat Customer",
    langToggleLabel: "اردو",
    categories: {
      All: "All",
      Cleaning: "Cleaning",
      Maintenance: "Maintenance",
      Healthcare: "Healthcare",
      Woodwork: "Woodwork",
      Electrical: "Electrical",
      Cooling: "Cooling",
    },
    services: {
      "srv-cleaner": {
        name: "Home Cleaner",
        duration: "2 - 3 hrs",
        description: "Deep cleaning for rooms, kitchen, and bathrooms.",
      },
      "srv-plumber": {
        name: "Plumber",
        duration: "1 - 2 hrs",
        description: "Leak repair, pipe fitting, sink and water pump maintenance.",
      },
      "srv-nurse": {
        name: "Home Nurse",
        duration: "Per Shift",
        description:
          "Compassionate home care, vitals check, and elderly assistance.",
      },
      "srv-carpenter": {
        name: "Carpenter",
        duration: "2 hrs",
        description: "Door alignment, cabinet repair, and custom woodwork.",
      },
      "srv-electrician": {
        name: "Electrician",
        duration: "1 - 2 hrs",
        description:
          "Wiring faults, switchboards, UPS/inverter and breaker checks.",
      },
      "srv-ac": {
        name: "AC Technician",
        duration: "1 - 2 hrs",
        description: "AC servicing, gas top-up, and cooling performance tuning.",
      },
    },
  },
  ur: {
    badge: "سہولت سروسز",
    heading: "گھریلو اور کیئر سروسز",
    all: "سب",
    startingFrom: "شروع قیمت",
    bookNow: "بک کریں",
    newBooking: "نئی بکنگ",
    serviceAddress: "سروس کا پتہ",
    addressPlaceholder: "مکان / گلی / علاقہ",
    useCurrentLocation: "موجودہ لوکیشن استعمال کریں",
    fetchingGps: "جی پی ایس لائی جا رہی ہے...",
    shareLiveGps: "پرووائڈر کے ساتھ لائیو جی پی ایس لوکیشن شیئر کریں",
    cancel: "منسوخ",
    confirmBooking: "بکنگ کنفرم کریں",
    gpsUnavailable: "جی پی ایس دستیاب نہیں",
    gpsUnavailableText: "آپ کا براؤزر موجودہ لوکیشن سپورٹ نہیں کرتا۔",
    locationNeededTitle: "لوکیشن کی اجازت درکار ہے",
    locationNeededText:
      "لائیو لوکیشن شیئر کرنے کے لیے اجازت دیں یا پتہ لکھیں۔",
    addressRequiredTitle: "پتہ یا جی پی ایس درکار ہے",
    addressRequiredText:
      "براہ کرم سروس کا پتہ درج کریں یا موجودہ لوکیشن پر کلک کریں۔",
    bookingPlacedTitle: "بکنگ درج ہو گئی (پینڈنگ)",
    serviceLabel: "سروس",
    trackingIdLabel: "ٹریکنگ آئی ڈی",
    statusLabel: "اسٹیٹس",
    statusPendingText: "پینڈنگ (پرووائڈر کی تصدیق درکار ہے)",
    myBookingsBtn: "میری بکنگز",
    stayHereBtn: "یہیں رہیں",
    defaultCustomerName: "سہولت صارف",
    langToggleLabel: "English",
    categories: {
      All: "سب",
      Cleaning: "صفائی",
      Maintenance: "مرمت",
      Healthcare: "ہیلتھ کیئر",
      Woodwork: "لکڑی کا کام",
      Electrical: "الیکٹریکل",
      Cooling: "کولنگ",
    },
    services: {
      "srv-cleaner": {
        name: "ہوم کلینر",
        duration: "2 - 3 گھنٹے",
        description: "کمروں، کچن اور باتھ رومز کی مکمل صفائی۔",
      },
      "srv-plumber": {
        name: "پلمبر",
        duration: "1 - 2 گھنٹے",
        description: "لیکیج مرمت، پائپ فٹنگ، سنک اور واٹر پمپ سروس۔",
      },
      "srv-nurse": {
        name: "ہوم نرس",
        duration: "فی شفٹ",
        description: "گھر پر نگہداشت، وائٹلز چیک اور بزرگوں کی دیکھ بھال۔",
      },
      "srv-carpenter": {
        name: "کارپینٹر",
        duration: "2 گھنٹے",
        description: "دروازے سیٹ کرنا، کیبنٹ مرمت اور فرنیچر کا کام۔",
      },
      "srv-electrician": {
        name: "الیکٹریشن",
        duration: "1 - 2 گھنٹے",
        description: "وائرنگ فالٹس، سوئچ بورڈ، یو پی ایس اور بریکر چیک۔",
      },
      "srv-ac": {
        name: "اے سی ٹیکنیشن",
        duration: "1 - 2 گھنٹے",
        description: "اے سی سروسنگ، گیس ٹاپ اپ اور کولنگ ٹیوننگ۔",
      },
    },
  },
};

const SERVICES_LIST = [
  {
    id: "srv-cleaner",
    category: "Cleaning",
    price: 2500,
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "srv-plumber",
    category: "Maintenance",
    price: 1800,
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "srv-nurse",
    category: "Healthcare",
    price: 3500,
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "srv-carpenter",
    category: "Woodwork",
    price: 2200,
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "srv-electrician",
    category: "Electrical",
    price: 1700,
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "srv-ac",
    category: "Cooling",
    price: 2600,
    image:
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80",
  },
];

export default function Services({ theme = "dark", user = null }) {
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [lang, setLang] = useState(() => {
    try {
      const savedLang = localStorage.getItem("sahulat_lang");
      return savedLang === "ur" ? "ur" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("sahulat_lang", lang);
    } catch {
      // ignore storage error
    }
  }, [lang]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const isUrdu = lang === "ur";

  const getServiceText = (id) =>
    TRANSLATIONS[lang]?.services?.[id] ||
    TRANSLATIONS.en.services[id] || {
      name: "Service",
      duration: "1 - 2 hrs",
      description: "",
    };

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
        title: t.gpsUnavailable,
        text: t.gpsUnavailableText,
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
          title: t.locationNeededTitle,
          text: t.locationNeededText,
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
        title: t.addressRequiredTitle,
        text: t.addressRequiredText,
      });
      return;
    }

    const localizedService = getServiceText(bookingService.id);
    const englishService =
      TRANSLATIONS.en.services[bookingService.id] || localizedService;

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
      serviceName: englishService.name,
      category: bookingService.category,
      image: bookingService.image,
      duration: englishService.duration,
      price: bookingService.price,
      address: finalAddress || `GPS (${coords.lat}, ${coords.lng})`,
      coordinates: coords,
      locationSharedWithProvider: Boolean(shareCurrentLocation && coords),
      mapsLink,
      customerName: user?.name || t.defaultCustomerName,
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
      title: t.bookingPlacedTitle,
      html: `
        <div style="text-align:left; font-size:14px; line-height:1.7;">
          <p><strong>${t.serviceLabel}:</strong> ${localizedService.name}</p>
          <p><strong>${t.trackingIdLabel}:</strong> <span style="color:#a855f7; font-weight:800;">${trackingId}</span></p>
          <p><strong>${t.statusLabel}:</strong> ${t.statusPendingText}</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: t.myBookingsBtn,
      cancelButtonText: t.stayHereBtn,
    });

    if (res.isConfirmed) {
      navigate("/bookings");
    }
  };

  const activeModalServiceText = bookingService
    ? getServiceText(bookingService.id)
    : null;

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            {t.badge}
          </span>
          <h1
            className={`text-2xl sm:text-3xl font-black mt-1 ${
              isDark ? "text-white" : "text-slate-950"
            }`}
          >
            {t.heading}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "en" ? "ur" : "en"))}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
              isDark
                ? "bg-[#1a0d36] text-fuchsia-300 border-purple-400/40 hover:bg-purple-900/50"
                : "bg-purple-50 text-purple-900 border-purple-300 hover:bg-purple-100"
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{t.langToggleLabel}</span>
          </button>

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
                {t.categories[cat] || cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredServices.map((srv) => {
          const localized = getServiceText(srv.id);
          return (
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
                    alt={localized.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-400">
                      {t.categories[srv.category] || srv.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold opacity-80">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      {localized.duration}
                    </span>
                  </div>
                  <h2 className="text-lg font-black">{localized.name}</h2>
                  <p className="text-xs sm:text-sm opacity-80">
                    {localized.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-purple-500/15 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase font-bold opacity-70 block">
                    {t.startingFrom}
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
                  {t.bookNow}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Booking Modal */}
      {bookingService && activeModalServiceText && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            dir={isUrdu ? "rtl" : "ltr"}
            className={`w-full max-w-lg rounded-3xl p-6 border space-y-5 ${
              isDark
                ? "bg-[#120924] border-purple-500/35 text-white"
                : "bg-white border-purple-200 text-slate-950"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold text-purple-400 uppercase">
                  {t.newBooking}
                </span>
                <h3 className="text-xl font-black">
                  {activeModalServiceText.name}
                </h3>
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
                  {t.serviceAddress}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.addressPlaceholder}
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
                  {locating ? t.fetchingGps : t.useCurrentLocation}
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
                <span>{t.shareLiveGps}</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingService(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold border border-purple-400/30"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow"
                >
                  <MapPin className="w-4 h-4" />
                  {t.confirmBooking}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}