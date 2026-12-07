import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  CreditCard,
  Sparkles,
  History,
  CheckCircle2,
} from "lucide-react";

const DEFAULT_WALLET = {
  balance: 15000,
  transactions: [
    {
      id: "TXN-901",
      title: "Welcome Wallet Bonus",
      type: "credit",
      amount: 15000,
      date: "2026-12-01 10:00 AM",
      status: "Completed",
    },
  ],
};

export default function Wallet({ theme = "dark", user = null }) {
  const isDark = theme === "dark";

  const [walletData, setWalletData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("sahulat_wallet") || "null");
      if (saved && typeof saved.balance === "number") {
        return {
          balance: saved.balance,
          transactions: Array.isArray(saved.transactions)
            ? saved.transactions
            : [],
        };
      }
    } catch {
      // fallback to default
    }
    return DEFAULT_WALLET;
  });

  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem("sahulat_wallet", JSON.stringify(walletData));
    } catch {
      // ignore storage error
    }
  }, [walletData]);

  useEffect(() => {
    try {
      const savedBookings = JSON.parse(
        localStorage.getItem("sahulat_bookings") || "[]"
      );
      setBookings(Array.isArray(savedBookings) ? savedBookings : []);
    } catch {
      setBookings([]);
    }
  }, []);

  const swalTheme = {
    background: isDark ? "#120924" : "#ffffff",
    color: isDark ? "#f8fafc" : "#0f172a",
    confirmButtonColor: "#7c3aed",
    cancelButtonColor: isDark ? "#312e81" : "#64748b",
  };

  const handleTopUp = async () => {
    const { value: amountStr } = await Swal.fire({
      ...swalTheme,
      title: "Add Balance to Wallet",
      input: "number",
      inputLabel: "Amount (PKR)",
      inputPlaceholder: "e.g. 5000",
      inputValue: "5000",
      showCancelButton: true,
      confirmButtonText: "Add Funds",
      cancelButtonText: "Cancel",
      inputValidator: (val) => {
        const num = Number(val);
        if (!num || num <= 0) {
          return "Valid amount (PKR) enter karein!";
        }
        return null;
      },
    });

    if (amountStr) {
      const amount = Number(amountStr);
      const newTxn = {
        id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        title: "Wallet Top-Up",
        type: "credit",
        amount,
        date: new Date().toLocaleString(),
        status: "Completed",
      };

      setWalletData((prev) => ({
        balance: Number(prev?.balance || 0) + amount,
        transactions: [newTxn, ...(prev?.transactions || [])],
      }));

      Swal.fire({
        ...swalTheme,
        icon: "success",
        title: "Balance Added!",
        text: `PKR ${amount.toLocaleString()} aapke Sahulat Wallet mein add ho gaye hain.`,
        timer: 1400,
        showConfirmButton: false,
      });
    }
  };

  const handlePayForBooking = async (booking) => {
    const cost = Number(booking?.price || 0);
    if (walletData.balance < cost) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Insufficient Balance",
        text: "Pehle wallet mein funds add karein.",
      });
      return;
    }

    const res = await Swal.fire({
      ...swalTheme,
      icon: "question",
      title: `Pay PKR ${cost.toLocaleString()}?`,
      text: `${booking.serviceName} (${booking.trackingId || booking.id}) ki payment wallet se deduct karein?`,
      showCancelButton: true,
      confirmButtonText: "Pay Now",
      cancelButtonText: "Cancel",
    });

    if (res.isConfirmed) {
      const newTxn = {
        id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        title: `Paid: ${booking.serviceName} (${booking.trackingId || booking.id})`,
        type: "debit",
        amount: cost,
        date: new Date().toLocaleString(),
        status: "Completed",
      };

      setWalletData((prev) => ({
        balance: Math.max(0, Number(prev?.balance || 0) - cost),
        transactions: [newTxn, ...(prev?.transactions || [])],
      }));

      const updatedBookings = bookings.map((b) =>
        b.id === booking.id ? { ...b, paid: true } : b
      );
      setBookings(updatedBookings);
      localStorage.setItem("sahulat_bookings", JSON.stringify(updatedBookings));

      Swal.fire({
        ...swalTheme,
        icon: "success",
        title: "Payment Successful!",
        timer: 1400,
        showConfirmButton: false,
      });
    }
  };

  const balance = Number(walletData?.balance || 0);
  const transactions = Array.isArray(walletData?.transactions)
    ? walletData.transactions
    : [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-r from-[#14072b] via-[#2b0f59] to-[#170833] text-white shadow-2xl shadow-purple-950/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/15 text-white mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Sahulat Digital Wallet
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            My Wallet & Payments
          </h1>
          <p className="text-sm font-medium text-purple-100 mt-1">
            Account Holder: <strong>{user?.name || "Sahulat Member"}</strong>{" "}
            {user?.id ? `(${user.id})` : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={handleTopUp}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold bg-white text-purple-950 hover:bg-purple-100 transition shadow-lg active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Add Funds
        </button>
      </div>

      {/* Balance & Quick Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          className={`rounded-3xl p-6 border ${
            isDark
              ? "bg-[#130926] border-purple-400/35 text-white shadow-xl"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-400">
              Available Balance
            </span>
            <WalletIcon className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-3xl font-black">
            PKR {balance.toLocaleString()}
          </p>
          <p
            className={`text-xs font-medium mt-1 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Instant service payments ke liye ready
          </p>
        </div>

        <div
          className={`rounded-3xl p-6 border ${
            isDark
              ? "bg-[#130926] border-purple-400/30 text-white shadow-xl"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              Total Credits
            </span>
            <ArrowDownLeft className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-black">
            PKR{" "}
            {transactions
              .filter((t) => t.type === "credit")
              .reduce((sum, t) => sum + Number(t.amount || 0), 0)
              .toLocaleString()}
          </p>
          <p
            className={`text-xs font-medium mt-1 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Added funds & bonuses
          </p>
        </div>

        <div
          className={`rounded-3xl p-6 border ${
            isDark
              ? "bg-[#130926] border-purple-400/30 text-white shadow-xl"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-400">
              Total Spent
            </span>
            <ArrowUpRight className="w-5 h-5 text-rose-400" />
          </div>
          <p className="text-2xl font-black">
            PKR{" "}
            {transactions
              .filter((t) => t.type === "debit")
              .reduce((sum, t) => sum + Number(t.amount || 0), 0)
              .toLocaleString()}
          </p>
          <p
            className={`text-xs font-medium mt-1 ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Paid for service bookings
          </p>
        </div>
      </div>

      {/* Pending / Unpaid Bookings Quick Pay */}
      {bookings.length > 0 && (
        <div
          className={`rounded-3xl p-6 border space-y-4 ${
            isDark
              ? "bg-[#130926] border-purple-400/30 text-white"
              : "bg-white border-purple-300 text-slate-950 shadow-md"
          }`}
        >
          <h2 className="text-lg font-black flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-purple-400" />
            Bookings Payment
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  isDark
                    ? "bg-[#090514] border-purple-400/25"
                    : "bg-purple-50 border-purple-200"
                }`}
              >
                <div>
                  <p className="text-sm font-black">{b.serviceName}</p>
                  <p className="text-xs font-bold text-purple-400">
                    {b.trackingId || b.id} • Status: {b.status}
                  </p>
                  <p className="text-xs font-extrabold mt-1">
                    PKR {Number(b.price || 0).toLocaleString()}
                  </p>
                </div>

                {b.paid ? (
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                      isDark
                        ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                        : "bg-emerald-100 text-emerald-900 border-emerald-300"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Paid
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePayForBooking(b)}
                    className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow hover:opacity-95 transition"
                  >
                    Pay via Wallet
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div
        className={`rounded-3xl p-6 border space-y-4 ${
          isDark
            ? "bg-[#130926] border-purple-400/30 text-white"
            : "bg-white border-purple-300 text-slate-950 shadow-md"
        }`}
      >
        <h2 className="text-lg font-black flex items-center gap-2">
          <History className="w-5 h-5 text-purple-400" />
          Transaction History
        </h2>

        {transactions.length === 0 ? (
          <p className="text-sm font-medium opacity-75">
            Abhi koi transaction record nahi hai.
          </p>
        ) : (
          <div className="space-y-3">
            {transactions.map((txn) => {
              const isCredit = txn.type === "credit";
              return (
                <div
                  key={txn.id}
                  className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                    isDark
                      ? "bg-[#090514] border-purple-400/25"
                      : "bg-purple-50/70 border-purple-200"
                  }`}
                >
                  <div>
                    <p className="text-sm font-extrabold">{txn.title}</p>
                    <p
                      className={`text-xs font-medium ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {txn.id} • {txn.date}
                    </p>
                  </div>

                  <span
                    className={`text-sm font-black ${
                      isCredit ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {isCredit ? "+" : "-"} PKR{" "}
                    {Number(txn.amount || 0).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}