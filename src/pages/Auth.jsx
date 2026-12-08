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
  ArrowRight,
  Lock,
  User,
  KeyRound,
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

const ROLE_REDIRECTS = {
  customer: "/",
  provider: "/provider/jobs",
  admin: "/admin",
};

const normalizeContact = (val = "") => val.trim().toLowerCase();

const getAccountsRegistry = () => {
  try {
    const raw = JSON.parse(localStorage.getItem("sahulat_accounts") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

const saveAccountsRegistry = (list) => {
  localStorage.setItem("sahulat_accounts", JSON.stringify(list));
};

export default function Auth({ theme = "dark", onAuthSuccess }) {
  const navigate = useNavigate();
  const isDark = theme === "dark";

  // Start on "signup" so new users register first
  const [mode, setMode] = useState("signup"); // "signup" | "login"
  const [role, setRole] = useState("customer"); // "customer" | "provider" | "admin"
  const [authMethod, setAuthMethod] = useState("email"); // "email" | "phone"

  // All inputs start completely empty
  const [accountId, setAccountId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Provider mandatory fields start empty
  const [specialty, setSpecialty] = useState("Home Cleaner");
  const [experienceYears, setExperienceYears] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [cnicNumber, setCnicNumber] = useState("");
  const [cnicFile, setCnicFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);

  const labelClass = `flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide mb-2 ${
    isDark ? "text-purple-200" : "text-purple-950"
  }`;

  const inputClass = `w-full px-4 py-3 rounded-xl text-sm font-medium border outline-none transition-all duration-200 focus:ring-2 focus:ring-purple-500 ${
    isDark
      ? "bg-[#110824] border-purple-500/30 text-white placeholder:text-slate-500 focus:border-fuchsia-400"
      : "bg-purple-50/40 border-purple-200 text-slate-950 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white"
  }`;

  const swalTheme = {
    background: isDark ? "#120924" : "#ffffff",
    color: isDark ? "#f8fafc" : "#0f172a",
    confirmButtonColor: "#7c3aed",
    cancelButtonColor: isDark ? "#312e81" : "#64748b",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const activeFieldName = authMethod === "email" ? "Email" : "Phone";
    const activeFieldValue =
      authMethod === "email" ? email.trim() : phone.trim();
    const normalizedIdentifier = normalizeContact(activeFieldValue);
    const trimmedName = name.trim();
    const trimmedPassword = password.trim();
    const trimmedAccountId = accountId.trim().toUpperCase();

    if (!activeFieldValue || !trimmedPassword) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Missing Fields",
        text: `${activeFieldName} aur Password dono enter karna zaroori hai.`,
      });
      return;
    }

    const accounts = getAccountsRegistry();

    if (mode === "login") {
      const existingAccount = accounts.find(
        (acc) =>
          acc.role === role &&
          normalizeContact(acc.authValue) === normalizedIdentifier
      );

      if (!existingAccount) {
        Swal.fire({
          ...swalTheme,
          icon: "error",
          title: "Account Not Registered!",
          html: `Is <b>${activeFieldName}</b> (${activeFieldValue}) aur <b>${role}</b> role ke saath koi account registered nahi hai. Pehle <b>Sign Up</b> karein.`,
        });
        return;
      }

      if (existingAccount.password !== trimmedPassword) {
        Swal.fire({
          ...swalTheme,
          icon: "error",
          title: "Incorrect Password",
          text: "Password galat hai. Dobara check karein.",
        });
        return;
      }

      onAuthSuccess?.(existingAccount);

      await Swal.fire({
        ...swalTheme,
        icon: "success",
        title: "Login Successful!",
        text: `Welcome back, ${existingAccount.name} (${existingAccount.id})`,
        confirmButtonText: "Continue",
      });

      navigate(ROLE_REDIRECTS[existingAccount.role] || "/");
      return;
    }

    // SIGN UP MODE
    if (!trimmedName) {
      Swal.fire({
        ...swalTheme,
        icon: "warning",
        title: "Name Required",
        text: "Sign up karne ke liye apna Full Name likhna zaroori hai.",
      });
      return;
    }

    const duplicateAccount = accounts.find(
      (acc) =>
        acc.role === role &&
        normalizeContact(acc.authValue) === normalizedIdentifier
    );

    if (duplicateAccount) {
      Swal.fire({
        ...swalTheme,
        icon: "warning",
        title: "Already Registered",
        text: "Yeh email/phone pehle se is role par registered hai. Login tab use karein.",
      });
      return;
    }

    // Strict Provider Gate: Provider ID + CNIC Number + CNIC File + CV File are mandatory
    if (role === "provider") {
      if (!trimmedAccountId) {
        Swal.fire({
          ...swalTheme,
          icon: "error",
          title: "Provider ID Required",
          text: "Jab tak aap apni Provider ID (e.g. PRV-102938) nahi banate, provider account create nahi hoga.",
        });
        return;
      }

      if (!cnicNumber.trim() || !cnicFile || !cvFile) {
        Swal.fire({
          ...swalTheme,
          icon: "error",
          title: "CNIC & CV Mandatory!",
          html: "Jab tak aap <b>CNIC Number</b>, <b>CNIC File</b> aur <b>CV</b> upload nahi kar dete, provider account create nahi hoga.",
        });
        return;
      }
    }

    const prefix =
      role === "provider" ? "PRV" : role === "admin" ? "ADM" : "CUS";
    const finalAccountId =
      trimmedAccountId ||
      `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

    const ownerKey = `${role}::${normalizedIdentifier}::${finalAccountId}`;

    const providerProfile =
      role === "provider"
        ? {
            specialty,
            experienceYears: experienceYears.trim() || "0",
            city: city.trim() || "Karachi",
            bio: bio.trim(),
            cnicNumber: cnicNumber.trim(),
            cnicFileName: cnicFile.name,
            cvFileName: cvFile.name,
            verificationStatus: "Verified Documents Submitted",
          }
        : null;

    const newAccount = {
      id: finalAccountId,
      ownerKey,
      name: trimmedName,
      email: authMethod === "email" ? activeFieldValue : email.trim(),
      phone: authMethod === "phone" ? activeFieldValue : phone.trim(),
      password: trimmedPassword,
      authField: activeFieldName,
      authValue: activeFieldValue,
      role,
      providerProfile,
      createdAt: new Date().toLocaleString(),
    };

    saveAccountsRegistry([newAccount, ...accounts]);
    onAuthSuccess?.(newAccount);

    await Swal.fire({
      ...swalTheme,
      icon: "success",
      title: "Account Created!",
      html: `
        <div style="text-align:left; font-size:14px; line-height:1.7;">
          <p><strong>Account ID:</strong> ${finalAccountId}</p>
          <p><strong>Name:</strong> ${trimmedName}</p>
          <p><strong>Role:</strong> ${role}</p>
          ${
            role === "provider"
              ? `<p><strong>CNIC & CV:</strong> Uploaded (${cnicFile.name}, ${cvFile.name})</p>`
              : ""
          }
        </div>
      `,
      confirmButtonText: "Open Dashboard",
    });

    navigate(ROLE_REDIRECTS[role] || "/");
  };

  return (
    <div className="fixed inset-0 z-40 w-screen h-screen overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT HALF: Black & Purple Brand Quote Panel */}
      <div className="lg:col-span-5 relative flex flex-col justify-between p-8 sm:p-12 bg-gradient-to-br from-[#07030f] via-[#1c093d] to-[#3b1178] animate-gradient-flow text-white overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-purple-600/25 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-fuchsia-500/20 blur-3xl animate-float-slow" />

        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-950/60">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-black tracking-tight block leading-none">
              Sahulat
            </span>
            <span className="text-[11px] font-semibold text-purple-200">
              Smart Home & Care Hub
            </span>
          </div>
        </div>

        <div className="relative z-10 my-12 max-w-md space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-purple-300/25 flex items-center justify-center">
            <Quote className="w-6 h-6 text-fuchsia-300" />
          </div>
          <blockquote className="text-2xl sm:text-3xl font-extrabold leading-snug tracking-tight text-white">
            “A calm, well-cared home gives every family the comfort to breathe
            easy and focus on what truly matters.”
          </blockquote>
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-purple-200">
            Private Accounts • Verified Care
          </p>
        </div>

        <div className="relative z-10 text-xs font-medium text-purple-200/80">
          Har user ka apna private account, bookings aur wallet.
        </div>
      </div>

      {/* RIGHT HALF: Clean Authentication Form */}
      <div
        className={`lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-14 transition-colors duration-300 ${
          isDark
            ? "bg-[#090512] text-slate-100"
            : "bg-gradient-to-br from-purple-50/70 via-white to-violet-50/70 text-slate-950"
        }`}
      >
        <div className="w-full max-w-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1
                className={`text-2xl sm:text-3xl font-black tracking-tight ${
                  isDark ? "text-white" : "text-slate-950"
                }`}
              >
                {mode === "signup" ? "Create Account" : "Sign In"}
              </h1>
              <p
                className={`text-xs sm:text-sm font-medium mt-1 ${
                  isDark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {mode === "signup"
                  ? "Pehle Sign Up karke apna private account banayein."
                  : "Sirf registered email/phone se login mumkin hai."}
              </p>
            </div>

            {/* Sign Up / Login Toggle */}
            <div
              className={`inline-flex p-1 rounded-xl border ${
                isDark
                  ? "bg-[#120924] border-purple-500/25"
                  : "bg-purple-100/80 border-purple-200"
              }`}
            >
              {["signup", "login"].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                    mode === m
                      ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow"
                      : isDark
                      ? "text-slate-300 hover:text-white"
                      : "text-slate-800 hover:text-purple-950"
                  }`}
                >
                  {m === "signup" ? "Sign Up" : "Login"}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selector */}
            <div>
              <label className={labelClass}>Account Role</label>
              <div
                className={`grid grid-cols-3 gap-2 p-1.5 rounded-2xl border ${
                  isDark
                    ? "bg-[#120924] border-purple-500/25"
                    : "bg-purple-100/70 border-purple-200"
                }`}
              >
                {[
                  { key: "customer", label: "Customer", Icon: UserCheck },
                  { key: "provider", label: "Provider", Icon: Briefcase },
                  { key: "admin", label: "Admin", Icon: ShieldCheck },
                ].map(({ key, label, Icon }) => {
                  const active = role === key;
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setRole(key)}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                        active
                          ? "bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-purple-900/40"
                          : isDark
                          ? "text-slate-300 hover:bg-purple-950/60 hover:text-white"
                          : "text-slate-800 hover:bg-white hover:text-purple-950"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name + Auth Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  <User className="w-3.5 h-3.5 text-purple-400" />
                  Full Name {mode === "signup" ? "*" : ""}
                </label>
                <input
                  type="text"
                  required={mode === "signup"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Authenticate Via</label>
                <div
                  className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
                    isDark
                      ? "bg-[#120924] border-purple-500/25"
                      : "bg-purple-100/70 border-purple-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setAuthMethod("email")}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition ${
                      authMethod === "email"
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white"
                        : isDark
                        ? "text-slate-300 hover:text-white"
                        : "text-slate-800"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMethod("phone")}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition ${
                      authMethod === "phone"
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white"
                        : isDark
                        ? "text-slate-300 hover:text-white"
                        : "text-slate-800"
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Phone
                  </button>
                </div>
              </div>
            </div>

            {/* Email/Phone + Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {authMethod === "email" ? (
                <div>
                  <label className={labelClass}>
                    <Mail className="w-3.5 h-3.5 text-purple-400" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    className={inputClass}
                  />
                </div>
              ) : (
                <div>
                  <label className={labelClass}>
                    <Phone className="w-3.5 h-3.5 text-purple-400" />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>
                  <Lock className="w-3.5 h-3.5 text-purple-400" />
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Provider Mandatory ID, CNIC & CV Section */}
            {role === "provider" && mode === "signup" && (
              <div
                className={`rounded-2xl p-4 sm:p-5 border space-y-4 ${
                  isDark
                    ? "bg-[#140a29] border-purple-500/30"
                    : "bg-purple-50/80 border-purple-200"
                }`}
              >
                <p className="text-xs font-extrabold uppercase tracking-wider text-purple-400">
                  Provider ID, CNIC & CV (Account Create Ke Liye Zaroori)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>
                      <KeyRound className="w-3.5 h-3.5 text-purple-400" />
                      Create Provider ID *
                    </label>
                    <input
                      type="text"
                      value={accountId}
                      onChange={(e) => setAccountId(e.target.value)}
                      placeholder="e.g. PRV-554433"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Service Skill</label>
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
                              ? "bg-[#110824] text-white"
                              : "bg-white text-slate-950"
                          }
                        >
                          {sp}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Experience (Yrs)</label>
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="Years"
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
                        ? "bg-[#110824] border-purple-400/40 hover:border-fuchsia-400"
                        : "bg-white border-purple-300 hover:border-purple-600"
                    }`}
                  >
                    <span className="flex items-center gap-1 text-xs font-extrabold text-purple-400">
                      <FileText className="w-3.5 h-3.5" />
                      Upload CV *
                    </span>
                    <span className="text-[11px] truncate mt-1 opacity-80 flex items-center gap-1">
                      <Upload className="w-3 h-3 shrink-0" />
                      {cvFile ? cvFile.name : "Select CV"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>

                  <label
                    className={`flex flex-col justify-center p-3 rounded-xl border border-dashed cursor-pointer transition ${
                      isDark
                        ? "bg-[#110824] border-purple-400/40 hover:border-fuchsia-400"
                        : "bg-white border-purple-300 hover:border-purple-600"
                    }`}
                  >
                    <span className="flex items-center gap-1 text-xs font-extrabold text-purple-400">
                      <IdCard className="w-3.5 h-3.5" />
                      Upload CNIC *
                    </span>
                    <span className="text-[11px] truncate mt-1 opacity-80 flex items-center gap-1">
                      <Upload className="w-3 h-3 shrink-0" />
                      {cnicFile ? cnicFile.name : "Select CNIC"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setCnicFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>Bio</label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Short description of your skills"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl text-sm font-extrabold bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 animate-gradient-flow text-white shadow-xl shadow-purple-900/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 inline-flex items-center justify-center gap-2"
            >
              <span>
                {mode === "signup" ? "Create Account" : "Login to Account"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}