import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../api/client";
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

const ROLE_PRESETS = {
  customer: {
    id: "CUS-100101",
    role: "customer",
    label: "Customer ID",
    name: "Ali Raza (Customer)",
    email: "customer@sahulat.pk",
    phone: "0300-1112233",
    password: "User@123",
    redirectTo: "/",
  },
  provider: {
    id: "PRV-200202",
    role: "provider",
    label: "Provider ID",
    name: "Usman Tariq (Provider)",
    email: "provider@sahulat.pk",
    phone: "0311-4445566",
    password: "Provider@123",
    redirectTo: "/provider/jobs",
  },
  admin: {
    id: "",
    role: "admin",
    label: "Admin ID",
    name: "",
    email: "",
    phone: "",
    password: "",
    redirectTo: "/admin",
  },
};

export default function Auth({ theme = "dark", onAuthSuccess }) {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const isDark = theme === "dark";

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [role, setRole] = useState("customer"); // "customer" | "provider" | "admin"
  const [authMethod, setAuthMethod] = useState("email"); // "email" | "phone"

  // Role-specific IDs
  const [accountIds, setAccountIds] = useState({
    customer: ROLE_PRESETS.customer.id,
    provider: ROLE_PRESETS.provider.id,
    admin: ROLE_PRESETS.admin.id,
  });

  // Basic Auth Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  // Provider Profile + CV + CNIC Fields
  const [showProviderProfileForm, setShowProviderProfileForm] = useState(true);
  const [specialty, setSpecialty] = useState("Home Cleaner");
  const [experienceYears, setExperienceYears] = useState("2");
  const [city, setCity] = useState("Karachi");
  const [bio, setBio] = useState("");
  const [cnicNumber, setCnicNumber] = useState("");
  const [cnicFile, setCnicFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);

  const labelClass = `block text-xs font-bold mb-1.5 ${
    isDark ? "text-slate-100" : "text-slate-900"
  }`;

  const sectionLabelClass = `block text-xs font-extrabold uppercase tracking-wider mb-2 ${
    isDark ? "text-purple-300" : "text-purple-900"
  }`;

  const inputClass = `w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition focus:ring-2 focus:ring-purple-500 ${
    isDark
      ? "bg-[#090514] border-purple-400/35 text-white placeholder:text-slate-400"
      : "bg-white border-purple-300 text-slate-950 placeholder:text-slate-500"
  }`;

  const segmentContainerClass = `grid gap-2 p-1.5 rounded-2xl border ${
    isDark
      ? "bg-[#090514]/90 border-purple-400/30"
      : "bg-purple-100/90 border-purple-300"
  }`;

  const getSegmentBtnClass = (active) =>
    `flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
      active
        ? "bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-purple-900/40"
        : isDark
        ? "text-slate-200 hover:bg-purple-900/50 hover:text-white"
        : "text-slate-900 hover:bg-white/80 hover:text-purple-950"
    }`;

  const swalTheme = {
    background: isDark ? "#120924" : "#ffffff",
    color: isDark ? "#f8fafc" : "#0f172a",
    confirmButtonColor: "#7c3aed",
    cancelButtonColor: isDark ? "#312e81" : "#64748b",
  };

  const applyPreset = (targetRole) => {
    if (targetRole === "admin") {
      setRole("admin");
      setAccountIds((prev) => ({ ...prev, admin: "" }));
      setName(""); setEmail(""); setPhone(""); setPassword("");
      return;
    }
    const preset = ROLE_PRESETS[targetRole];
    if (!preset) return;
    setRole(targetRole);
    setAccountIds((prev) => ({ ...prev, [targetRole]: preset.id }));
    setName(preset.name);
    setEmail(preset.email);
    setPhone(preset.phone);
    setPassword(preset.password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (role === "admin") {
      try {
        const adminUser = mode === "signup"
          ? await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password, role: "admin", inviteCode: inviteCode.trim() })
          : await login(email.trim(), password);
        if (adminUser.role !== "admin") {
          localStorage.removeItem("sahulat_token");
          throw new Error("This account does not have admin access.");
        }
        const authenticatedUser = { ...adminUser, id: adminUser._id, authField: "Email", authValue: adminUser.email };
        onAuthSuccess?.(authenticatedUser);
        navigate("/admin");
      } catch (error) {
        Swal.fire({ ...swalTheme, icon: "error", title: "Admin authentication failed", text: errMsg(error) || error.message });
      }
      return;
    }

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
      accountIds[role]?.trim() || ROLE_PRESETS[role]?.id || "USR-000001";

    const providerProfile =
      role === "provider" && showProviderProfileForm
        ? {
            specialty,
            experienceYears,
            city,
            bio,
            cnicNumber,
            cnicFileName: cnicFile?.name || "",
            cvFileName: cvFile?.name || "",
            verificationStatus: "Pending Verification",
          }
        : null;

    const authenticatedUser = {
      id: activeRoleId,
      roleIds: accountIds,
      name:
        name.trim() ||
        ROLE_PRESETS[role]?.name ||
        "Sahulat Member",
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
      title: "Authentication Successful!",
      html: `
        <div style="text-align:left; font-size:14px; line-height:1.7;">
          <p><strong>Account ID:</strong> <span style="color:#a855f7; font-weight:800;">${activeRoleId}</span></p>
          <p><strong>Role:</strong> ${role}</p>
          <p><strong>Authenticated Via:</strong> ${activeFieldName}</p>
          <p><strong>${activeFieldName}:</strong> ${activeFieldValue}</p>
        </div>
      `,
      confirmButtonText: "Open Dashboard",
    });

    navigate(ROLE_PRESETS[role]?.redirectTo || "/");
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-4">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header Banner */}
        <div className="rounded-3xl p-6 sm:p-7 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-purple-200 mb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            3 Role IDs: Customer • Provider • Admin
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {mode === "login"
              ? "Sign In to Access Sahulat"
              : "Register & Access Sahulat"}
          </h1>
          <p className="text-sm font-medium text-purple-100 mt-1.5 leading-relaxed">
            Customer aur Provider ke demo accounts available hain. Admin access
            server invite code se verify hota hai.
          </p>
        </div>

        {/* 3 Role IDs Quick Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {["customer", "provider", "admin"].map((rKey) => {
            const preset = ROLE_PRESETS[rKey];
            const isSelected = role === rKey;
            return (
              <button
                type="button"
                key={rKey}
                onClick={() => applyPreset(rKey)}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  isSelected
                    ? "bg-gradient-to-br from-purple-700/80 via-violet-800/80 to-fuchsia-800/80 text-white border-purple-300 shadow-lg shadow-purple-900/40 scale-[1.01]"
                    : isDark
                    ? "bg-[#120924] text-slate-100 border-purple-400/25 hover:border-purple-400/50"
                    : "bg-white text-slate-950 border-purple-300 hover:border-purple-500 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider opacity-85">
                    {rKey}
                  </span>
                  <KeyRound className="w-4 h-4 shrink-0 text-amber-300" />
                </div>
                <p className="text-sm font-black tracking-wide">
                  {rKey === "admin" ? "Secure admin access" : accountIds[rKey]}
                </p>
                <p className="text-[11px] font-medium opacity-80 mt-0.5 truncate">
                  {rKey === "admin" ? "Invite code required" : preset.email}
                </p>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className={`rounded-3xl p-6 sm:p-8 border space-y-6 transition-all duration-300 ${
            isDark
              ? "bg-[#120924] border-purple-400/30 text-slate-100 shadow-xl shadow-black/50"
              : "bg-white border-purple-300 text-slate-900 shadow-lg"
          }`}
        >
          {/* Mode Switch + 3 Role Switch */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className={sectionLabelClass}>Auth Mode</label>
              <div className={`${segmentContainerClass} grid-cols-2`}>
                {["signup", "login"].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setMode(m)}
                    className={getSegmentBtnClass(mode === m)}
                  >
                    {m === "signup" ? "Sign Up" : "Login"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={sectionLabelClass}>Select Role (3 Accounts)</label>
              <div className={`${segmentContainerClass} grid-cols-3`}>
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={getSegmentBtnClass(role === "customer")}
                >
                  <UserCheck className="w-4 h-4" />
                  Customer
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole("provider");
                    setShowProviderProfileForm(true);
                  }}
                  className={getSegmentBtnClass(role === "provider")}
                >
                  <Briefcase className="w-4 h-4" />
                  Provider
                </button>

                <button
                  type="button"
                  onClick={() => { setRole("admin"); setInviteCode(""); }}
                  className={getSegmentBtnClass(role === "admin")}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </button>
              </div>
            </div>
          </div>

          {/* Role ID + Auth Field Selector */}
          {role !== "admin" && <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                {ROLE_PRESETS[role]?.label || "Account ID"} *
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
                placeholder="CUS-100101 / PRV-200202 / ADM-300303"
                className={inputClass}
              />
            </div>

            <div>
              <label className={sectionLabelClass}>Authenticate Using</label>
              <div className={`${segmentContainerClass} grid-cols-2`}>
                <button
                  type="button"
                  onClick={() => setAuthMethod("email")}
                  className={getSegmentBtnClass(authMethod === "email")}
                >
                  <Mail className="w-4 h-4" />
                  Email Field
                </button>

                <button
                  type="button"
                  onClick={() => setAuthMethod("phone")}
                  className={getSegmentBtnClass(authMethod === "phone")}
                >
                  <Phone className="w-4 h-4" />
                  Phone Field
                </button>
              </div>
            </div>
          </div>}

          {/* Basic Credentials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name</label>
              <input
                type="text"
                required={role === "admin" && mode === "signup"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Apna poora naam likhein"
                className={inputClass}
              />
            </div>

            {role === "admin" || authMethod === "email" ? (
              <div>
                <label className={labelClass}>
                  Email *{" "}
                  <span
                    className={
                      isDark
                        ? "text-purple-300 font-semibold"
                        : "text-purple-800 font-semibold"
                    }
                  >
                    (Active Auth Field)
                  </span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={inputClass}
                />
              </div>
            ) : (
              <div>
                <label className={labelClass}>
                  Phone *{" "}
                  <span
                    className={
                      isDark
                        ? "text-purple-300 font-semibold"
                        : "text-purple-800 font-semibold"
                    }
                  >
                    (Active Auth Field)
                  </span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className={inputClass}
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className={labelClass}>Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            {role === "admin" && mode === "signup" && (
              <div>
                <label className={labelClass}>Phone *</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03XX-XXXXXXX" className={inputClass} />
              </div>
            )}
            {role === "admin" && mode === "signup" && (
              <div className="sm:col-span-2">
                <label className={labelClass}>Admin Invite Code *</label>
                <input type="password" required value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="Enter ADMIN_INVITE_CODE from the server environment" autoComplete="off" className={inputClass} />
                <p className="mt-1.5 text-xs opacity-75">Yeh code sirf server par verify hota hai; browser mein store nahi hota.</p>
              </div>
            )}
          </div>

          {/* Provider Profile Creation Section (with CV & CNIC) */}
          {role === "provider" && (
            <div
              className={`rounded-2xl p-5 sm:p-6 border space-y-5 transition-all duration-300 ${
                isDark
                  ? "bg-[#180b33] border-purple-400/35 text-slate-100"
                  : "bg-purple-50 border-purple-300 text-slate-900"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck
                    className={`w-5 h-5 ${
                      isDark ? "text-purple-300" : "text-purple-800"
                    }`}
                  />
                  <div>
                    <h2
                      className={`text-base sm:text-lg font-extrabold ${
                        isDark ? "text-white" : "text-slate-950"
                      }`}
                    >
                      Create Provider Profile (CV & CNIC)
                    </h2>
                    <p
                      className={`text-xs font-medium ${
                        isDark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      Authentication ke saath apni service category, CV aur CNIC
                      attach karein.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProviderProfileForm((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                    isDark
                      ? "bg-purple-700/40 text-white border-purple-400/40 hover:bg-purple-700/60"
                      : "bg-white text-purple-950 border-purple-400 hover:bg-purple-100"
                  }`}
                >
                  {showProviderProfileForm ? "Hide Profile Form" : "Create Profile"}
                </button>
              </div>

              {showProviderProfileForm && (
                <div
                  className={`space-y-4 pt-3 border-t ${
                    isDark ? "border-purple-400/25" : "border-purple-300"
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass}>
                        Service Skill / Category
                      </label>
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
                                ? "bg-[#090514] text-white"
                                : "bg-white text-slate-950"
                            }
                          >
                            {sp}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Experience (Years)</label>
                      <input
                        type="number"
                        min="0"
                        max="40"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>City</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Karachi / Lahore / Islamabad"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={`flex items-center gap-1.5 ${labelClass}`}>
                        <IdCard
                          className={`w-4 h-4 ${
                            isDark ? "text-purple-300" : "text-purple-800"
                          }`}
                        />
                        CNIC Number *
                      </label>
                      <input
                        type="text"
                        value={cnicNumber}
                        onChange={(e) => setCnicNumber(e.target.value)}
                        placeholder="42101-1234567-1"
                        className={inputClass}
                      />
                    </div>

                    <label
                      className={`flex flex-col justify-center p-3.5 rounded-xl border border-dashed cursor-pointer transition ${
                        isDark
                          ? "bg-[#090514] border-purple-400/50 hover:border-purple-300 text-slate-100"
                          : "bg-white border-purple-400 hover:border-purple-700 text-slate-900"
                      }`}
                    >
                      <span
                        className={`flex items-center gap-1.5 text-xs font-extrabold ${
                          isDark ? "text-purple-300" : "text-purple-900"
                        }`}
                      >
                        <FileText className="w-4 h-4" />
                        Upload CV (PDF/DOC) *
                      </span>
                      <span
                        className={`text-xs font-medium truncate mt-1 flex items-center gap-1 ${
                          isDark ? "text-slate-300" : "text-slate-700"
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5 shrink-0" />
                        {cvFile ? cvFile.name : "Choose CV file"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>

                    <label
                      className={`flex flex-col justify-center p-3.5 rounded-xl border border-dashed cursor-pointer transition ${
                        isDark
                          ? "bg-[#090514] border-purple-400/50 hover:border-purple-300 text-slate-100"
                          : "bg-white border-purple-400 hover:border-purple-700 text-slate-900"
                      }`}
                    >
                      <span
                        className={`flex items-center gap-1.5 text-xs font-extrabold ${
                          isDark ? "text-purple-300" : "text-purple-900"
                        }`}
                      >
                        <IdCard className="w-4 h-4" />
                        Upload CNIC (JPG/PNG/PDF) *
                      </span>
                      <span
                        className={`text-xs font-medium truncate mt-1 flex items-center gap-1 ${
                          isDark ? "text-slate-300" : "text-slate-700"
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5 shrink-0" />
                        {cnicFile ? cnicFile.name : "Choose CNIC file"}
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
                    <label className={labelClass}>
                      Short Profile Bio / Skills Summary
                    </label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Apne kaam ka experience aur skills ke baare mein likhein..."
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-2xl text-sm font-extrabold bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-xl shadow-purple-700/40 hover:shadow-purple-600/60 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200"
          >
            {role === "admin"
              ? mode === "signup" ? "Create Admin Account with Invite Code" : "Admin Login"
              : role === "provider"
              ? `Authenticate (${accountIds.provider}) & Save Profile`
              : `Authenticate (${accountIds[role]}) & Open Dashboard`}
          </button>
        </form>
      </div>
    </div>
  );
}
