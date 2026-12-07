import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  UserCheck,
  Briefcase,
  ShieldCheck,
  FileText,
  IdCard,
  Sparkles,
  Upload,
  Mail,
  Phone,
  Quote,
  CheckCircle2,
  MapPin,
  ArrowRight,
} from "lucide-react";

const PROVIDER_SPECIALTIES = [
  "Home Cleaner",
  "Plumber",
  "Home Nurse",
  "Carpenter",
  "Electrician",
  "AC Technician",
  "Painter",
  "Babysitter / Nanny",
  "Pest Control",
  "Movers & Packers",
  "Gardener",
  "Appliance Repair",
];

const ROLE_META = {
  customer: {
    id: "CUS-100101",
    role: "customer",
    label: "Customer ID",
    redirectTo: "/",
  },
  provider: {
    id: "PRV-200202",
    role: "provider",
    label: "Provider ID",
    redirectTo: "/provider/jobs",
  },
  admin: {
    id: "ADM-300303",
    role: "admin",
    label: "Admin ID",
    redirectTo: "/admin",
  },
};

export default function Auth({ theme = "dark", onAuthSuccess }) {
  const navigate = useNavigate();
  const isDark = theme === "dark";

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [role, setRole] = useState("customer"); // "customer" | "provider" | "admin"
  const [authMethod, setAuthMethod] = useState("email"); // "email" | "phone"

  const [accountIds, setAccountIds] = useState({
    customer: ROLE_META.customer.id,
    provider: ROLE_META.provider.id,
    admin: ROLE_META.admin.id,
  });

  // All personal input fields start empty
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Provider Profile + CV + CNIC Fields (start empty)
  const [showProviderProfileForm, setShowProviderProfileForm] = useState(true);
  const [specialty, setSpecialty] = useState("Home Cleaner");
  const [experienceYears, setExperienceYears] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [cnicNumber, setCnicNumber] = useState("");
  const [cnicFile, setCnicFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);

  const labelClass = `block text-xs font-bold mb-1.5 ${
    isDark ? "text-slate-100" : "text-slate-900"
  }`;

  const sectionLabelClass = `block text-[11px] font-extrabold uppercase tracking-wider mb-2 ${
    isDark ? "text-emerald-300" : "text-emerald-800"
  }`;

  const inputClass = `w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all duration-200 focus:ring-2 focus:ring-emerald-400 ${
    isDark
      ? "bg-[#081115] border-emerald-400/30 text-white placeholder:text-slate-500 focus:border-amber-400"
      : "bg-slate-50 border-emerald-200 text-slate-950 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white"
  }`;

  const segmentContainerClass = `grid gap-1.5 p-1.5 rounded-2xl border ${
    isDark
      ? "bg-[#081115] border-emerald-400/25"
      : "bg-emerald-50/90 border-emerald-200"
  }`;

  const getSegmentBtnClass = (active) =>
    `flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-extrabold transition-all duration-200 ${
      active
        ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 text-slate-950 shadow-md shadow-emerald-950/40"
        : isDark
        ? "text-slate-200 hover:bg-emerald-950/70 hover:text-white"
        : "text-slate-800 hover:bg-white hover:text-emerald-950"
    }`;

  const swalTheme = {
    background: isDark ? "#0d181d" : "#ffffff",
    color: isDark ? "#f8fafc" : "#0f172a",
    confirmButtonColor: "#059669",
    cancelButtonColor: isDark ? "#334155" : "#64748b",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const activeFieldName = authMethod === "email" ? "Email" : "Phone";
    const activeFieldValue =
      authMethod === "email" ? email.trim() : phone.trim();

    if (!activeFieldValue || !password.trim()) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Missing Fields",
        text: `${activeFieldName} aur Password dono enter karna zaroori hai.`,
      });
      return;
    }

    if (role === "provider" && showProviderProfileForm) {
      if (!cnicNumber.trim() || !cnicFile || !cvFile) {
        Swal.fire({
          ...swalTheme,
          icon: "warning",
          title: "Provider Profile Incomplete",
          html: "Provider profile create karne ke liye <b>CNIC Number</b>, <b>CNIC File</b> aur <b>CV</b> dono upload karna zaroori hai.",
        });
        return;
      }
    }

    const activeRoleId =
      accountIds[role]?.trim() || ROLE_META[role]?.id || "USR-000001";

    const providerProfile =
      role === "provider" && showProviderProfileForm
        ? {
            specialty,
            experienceYears: experienceYears.trim() || "0",
            city: city.trim() || "Karachi",
            bio: bio.trim(),
            cnicNumber: cnicNumber.trim(),
            cnicFileName: cnicFile?.name || "",
            cvFileName: cvFile?.name || "",
            verificationStatus: "Pending Verification",
          }
        : null;

    const authenticatedUser = {
      id: activeRoleId,
      roleIds: accountIds,
      name: name.trim() || "Sahulat Member",
      email: email.trim(),
      phone: phone.trim(),
      authField: activeFieldName,
      authValue: activeFieldValue,
      role,
      providerProfile,
    };

    onAuthSuccess?.(authenticatedUser);

    await Swal.fire({
      ...swalTheme,
      icon: "success",
      title: "Welcome to Sahulat!",
      html: `
        <div style="text-align:left; font-size:14px; line-height:1.7;">
          <p><strong>Account ID:</strong> <span style="color:#f59e0b; font-weight:800;">${activeRoleId}</span></p>
          <p><strong>Role:</strong> ${role}</p>
          <p><strong>Authenticated Via:</strong> ${activeFieldName}</p>
          <p><strong>${activeFieldName}:</strong> ${activeFieldValue}</p>
        </div>
      `,
      confirmButtonText: "Continue",
    });

    navigate(ROLE_META[role]?.redirectTo || "/");
  };

  return (
    <div className="min-h-[88vh] flex items-center justify-center py-3">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden border border-emerald-400/25 shadow-2xl shadow-black/50">
        {/* LEFT COLUMN: Animated Gradient Showcase, Picture, Quote & Role IDs */}
        <div className="lg:col-span-5 relative p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-emerald-950 via-teal-900 to-amber-950 animate-gradient-flow text-white overflow-hidden">
          {/* Decorative Ambient Glow Orbs */}
          <div className="pointer-events-none absolute -top-16 -left-16 w-52 h-52 rounded-full bg-emerald-400/20 blur-3xl animate-float-slow" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-amber-400/20 blur-3xl animate-float-slow" />

          <div className="space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-400/20 border border-amber-300/40 text-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Sahulat • Smart Home & Care Hub
            </div>

            {/* Picture Showcase */}
            <div className="group relative rounded-3xl overflow-hidden border border-white/15 h-48 sm:h-52 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1000&q=80"
                alt="Sahulat Home & Care Services"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-bold text-white">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-300/30">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  Live GPS Tracking
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/25 border border-amber-300/30">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  Trusted Pros
                </span>
              </div>
            </div>

            {/* Quote Card */}
            <div className="rounded-2xl p-5 bg-slate-950/45 border border-white/15 backdrop-blur-md space-y-2 shadow-lg">
              <Quote className="w-5 h-5 text-amber-300" />
              <p className="text-sm sm:text-base font-semibold italic text-white leading-relaxed">
                “A peaceful home begins with trusted hands—connecting families
                with reliable care, right when it matters most.”
              </p>
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                — Sahulat Care Promise
              </p>
            </div>
          </div>

          {/* 3 Role IDs Reference */}
          <div className="mt-6 pt-5 border-t border-white/15 relative z-10 space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
              Role IDs (Click to Switch Role)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {["customer", "provider", "admin"].map((rKey) => {
                const active = role === rKey;
                return (
                  <button
                    type="button"
                    key={rKey}
                    onClick={() => {
                      setRole(rKey);
                      if (rKey === "provider") setShowProviderProfileForm(true);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all duration-200 ${
                      active
                        ? "bg-gradient-to-r from-amber-400 to-orange-500 border-amber-200 text-slate-950 shadow-lg scale-[1.02]"
                        : "bg-slate-950/45 border-white/15 text-white hover:bg-slate-900/70"
                    }`}
                  >
                    <span className="block text-[10px] font-extrabold uppercase opacity-85">
                      {rKey}
                    </span>
                    <span className="block text-xs font-black truncate mt-0.5">
                      {accountIds[rKey]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Clean Empty-Input Authentication Form */}
        <div
          className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center transition-colors duration-300 ${
            isDark
              ? "bg-[#0e191e] text-slate-100"
              : "bg-white text-slate-900"
          }`}
        >
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-500 border border-amber-500/30">
              {mode === "login" ? "Member Sign In" : "Create New Account"}
            </span>
            <h1
              className={`text-2xl sm:text-3xl font-black mt-2 ${
                isDark ? "text-white" : "text-slate-950"
              }`}
            >
              {mode === "login" ? "Welcome Back" : "Join Sahulat Today"}
            </h1>
            <p
              className={`text-xs sm:text-sm font-medium mt-1 ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Apni details enter karein aur{" "}
              <strong className="text-amber-500">{accountIds[role]}</strong> ke
              saath continue karein.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Mode + Role + Auth Field */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={sectionLabelClass}>Mode</label>
                <div className={`${segmentContainerClass} grid-cols-2`}>
                  {["login", "signup"].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setMode(m)}
                      className={getSegmentBtnClass(mode === m)}
                    >
                      {m === "login" ? "Login" : "Sign Up"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={sectionLabelClass}>Role</label>
                <div className={`${segmentContainerClass} grid-cols-3`}>
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    className={getSegmentBtnClass(role === "customer")}
                    title="Customer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span className="truncate">Cust</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole("provider");
                      setShowProviderProfileForm(true);
                    }}
                    className={getSegmentBtnClass(role === "provider")}
                    title="Provider"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span className="truncate">Prov</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("admin")}
                    className={getSegmentBtnClass(role === "admin")}
                    title="Admin"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span className="truncate">Adm</span>
                  </button>
                </div>
              </div>

              <div>
                <label className={sectionLabelClass}>Auth Via</label>
                <div className={`${segmentContainerClass} grid-cols-2`}>
                  <button
                    type="button"
                    onClick={() => setAuthMethod("email")}
                    className={getSegmentBtnClass(authMethod === "email")}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMethod("phone")}
                    className={getSegmentBtnClass(authMethod === "phone")}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Phone
                  </button>
                </div>
              </div>
            </div>

            {/* Role ID & Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  {ROLE_META[role]?.label || "Account ID"} *
                </label>
                <input
                  type="text"
                  required
                  value={accountIds[role] || ""}
                  onChange={(e) =>
                    setAccountIds((prev) => ({
                      ...prev,
                      [role]: e.target.value,
                    }))
                  }
                  placeholder="CUS-100101"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email / Phone + Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {authMethod === "email" ? (
                <div>
                  <label className={labelClass}>Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className={inputClass}
                  />
                </div>
              ) : (
                <div>
                  <label className={labelClass}>Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>Password *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Provider Profile Section */}
            {role === "provider" && (
              <div
                className={`rounded-2xl p-4 sm:p-5 border space-y-4 ${
                  isDark
                    ? "bg-[#132229] border-emerald-400/25"
                    : "bg-emerald-50/70 border-emerald-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span className="text-xs sm:text-sm font-extrabold">
                      Provider Verification (CNIC & CV)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowProviderProfileForm((p) => !p)}
                    className="text-xs font-extrabold text-amber-500 hover:underline"
                  >
                    {showProviderProfileForm ? "Hide" : "Show"}
                  </button>
                </div>

                {showProviderProfileForm && (
                  <div className="space-y-3.5 pt-2 border-t border-emerald-400/20">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelClass}>Specialty</label>
                        <select
                          value={specialty}
                          onChange={(e) => setSpecialty(e.target.value)}
                          className={inputClass}
                        >
                          {PROVIDER_SPECIALTIES.map((sp) => (
                            <option
                              key={sp}
                              value={sp}
                              className={
                                isDark
                                  ? "bg-[#081115] text-white"
                                  : "bg-white text-slate-950"
                              }
                            >
                              {sp}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelClass}>Experience (Yrs)</label>
                        <input
                          type="number"
                          min="0"
                          max="40"
                          value={experienceYears}
                          onChange={(e) => setExperienceYears(e.target.value)}
                          placeholder="e.g. 3"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>City</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Enter city"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelClass}>CNIC Number *</label>
                        <input
                          type="text"
                          value={cnicNumber}
                          onChange={(e) => setCnicNumber(e.target.value)}
                          placeholder="42101-0000000-0"
                          className={inputClass}
                        />
                      </div>

                      <label
                        className={`flex flex-col justify-center p-3 rounded-xl border border-dashed cursor-pointer transition ${
                          isDark
                            ? "bg-[#081115] border-emerald-400/40 hover:border-amber-400"
                            : "bg-white border-emerald-300 hover:border-emerald-600"
                        }`}
                      >
                        <span className="flex items-center gap-1 text-xs font-extrabold text-amber-500">
                          <FileText className="w-3.5 h-3.5" />
                          CV File *
                        </span>
                        <span className="text-[11px] truncate mt-1 opacity-80 flex items-center gap-1">
                          <Upload className="w-3 h-3 shrink-0" />
                          {cvFile ? cvFile.name : "Upload CV"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) =>
                            setCvFile(e.target.files?.[0] || null)
                          }
                          className="hidden"
                        />
                      </label>

                      <label
                        className={`flex flex-col justify-center p-3 rounded-xl border border-dashed cursor-pointer transition ${
                          isDark
                            ? "bg-[#081115] border-emerald-400/40 hover:border-amber-400"
                            : "bg-white border-emerald-300 hover:border-emerald-600"
                        }`}
                      >
                        <span className="flex items-center gap-1 text-xs font-extrabold text-amber-500">
                          <IdCard className="w-3.5 h-3.5" />
                          CNIC File *
                        </span>
                        <span className="text-[11px] truncate mt-1 opacity-80 flex items-center gap-1">
                          <Upload className="w-3 h-3 shrink-0" />
                          {cnicFile ? cnicFile.name : "Upload CNIC"}
                        </span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) =>
                            setCnicFile(e.target.files?.[0] || null)
                          }
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div>
                      <label className={labelClass}>Bio / Notes</label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Write a short note about your services..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl text-sm font-black bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 animate-gradient-flow text-slate-950 shadow-xl shadow-emerald-950/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 inline-flex items-center justify-center gap-2"
            >
              <span>
                {mode === "login"
                  ? `Sign In (${accountIds[role]})`
                  : `Create Account (${accountIds[role]})`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}