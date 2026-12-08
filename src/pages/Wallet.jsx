import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Wallet as WalletIcon,
  PlusCircle,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
} from "lucide-react";

const DEFAULT_WALLET = {
  balance: 0,
  transactions: [],
};

const safeParseWallet = (rawText) => {
  try {
    const parsed = JSON.parse(rawText || "null");
    if (!parsed || typeof parsed !== "object") return DEFAULT_WALLET;
    const balance =
      typeof parsed.balance === "number" && Number.isFinite(parsed.balance)
        ? parsed.balance
        : 0;
    const transactions = Array.isArray(parsed.transactions)
      ? parsed.transactions.filter((t) => t && typeof t === "object")
      : [];
    return { balance, transactions };
  } catch {
    return DEFAULT_WALLET;
  }
};

export default function Wallet({ theme = "dark", user = null }) {
  const isDark = theme === "dark";

  const ownerKey =
    user?.ownerKey ||
    `user::${(user?.authValue || user?.email || user?.phone || "guest")
      .toString()
      .toLowerCase()}::${user?.id || "guest"}`;

  const storageKey = `sahulat_wallet_${encodeURIComponent(ownerKey)}`;

  const [wallet, setWallet] = useState(() => {
    try {
      return safeParseWallet(localStorage.getItem(storageKey));
    } catch {
      return DEFAULT_WALLET;
    }
  });

  const [amountInput, setAmountInput] = useState("");
  const [noteInput, setNoteInput] = useState("");

  useEffect(() => {
    try {
      setWallet(safeParseWallet(localStorage.getItem(storageKey)));
    } catch {
      setWallet(DEFAULT_WALLET);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(wallet));
    } catch {
      // ignore storage quota errors
    }
  }, [storageKey, wallet]);

  const handleAddFunds = async (e) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Swal.fire({
        background: isDark ? "#120924" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
        confirmButtonColor: "#7c3aed",
        icon: "error",
        title: "Invalid Amount",
        text: "0 se zyada valid amount enter karein.",
      });
      return;
    }

    const newTx = {
      id: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
      type: "Credit",
      amount: numericAmount,
      note: noteInput.trim() || "Wallet Top-up",
      date: new Date().toLocaleString(),
    };

    setWallet((prev) => ({
      balance: Number(prev?.balance || 0) + numericAmount,
      transactions: [newTx, ...(Array.isArray(prev?.transactions) ? prev.transactions : [])],
    }));

    setAmountInput("");
    setNoteInput("");

    await Swal.fire({
      background: isDark ? "#120924" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
      confirmButtonColor: "#7c3aed",
      icon: "success",
      title: "Funds Added",
      text: `PKR ${numericAmount.toLocaleString()} aapke private wallet mein add ho gaye.`,
    });
  };

  const transactions = Array.isArray(wallet?.transactions)
    ? wallet.transactions
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Private Account Wallet
          </span>
          <h1
            className={`text-2xl sm:text-3xl font-black mt-1 ${
              isDark ? "text-white" : "text-slate-950"
            }`}
          >
            My Wallet
          </h1>
        </div>

        {user?.id && (
          <span className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-purple-600/20 border border-purple-400/30 text-purple-300">
            Account: {user.id}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Balance & Top-up Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl p-6 bg-gradient-to-br from-[#1b093d] via-[#311069] to-[#4c1d95] text-white border border-purple-400/30 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
                Available Balance
              </span>
              <WalletIcon className="w-5 h-5 text-fuchsia-300" />
            </div>
            <p className="text-3xl sm:text-4xl font-black mt-3">
              PKR {Number(wallet?.balance || 0).toLocaleString()}
            </p>
            <p className="text-xs text-purple-200/80 mt-2">
              {user?.name || "Sahulat Member"} — Private Balance
            </p>
          </div>

          <form
            onSubmit={handleAddFunds}
            className={`rounded-2xl p-5 border space-y-4 ${
              isDark
                ? "bg-[#120924] border-purple-500/25 text-slate-100"
                : "bg-white border-purple-200 text-slate-900"
            }`}
          >
            <h2 className="text-base font-black">Add Funds</h2>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Amount (PKR) *
              </label>
              <input
                type="number"
                min="1"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="e.g. 2000"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-purple-500 ${
                  isDark
                    ? "bg-[#090512] border-purple-500/30 text-white"
                    : "bg-purple-50/40 border-purple-200 text-slate-950"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Note (Optional)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="e.g. Home service reserve"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-purple-500 ${
                  isDark
                    ? "bg-[#090512] border-purple-500/30 text-white"
                    : "bg-purple-50/40 border-purple-200 text-slate-950"
                }`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow inline-flex items-center justify-center gap-2 hover:opacity-95 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add Balance
            </button>
          </form>
        </div>

        {/* Transaction History */}
        <div
          className={`lg:col-span-7 rounded-2xl p-5 border space-y-4 ${
            isDark
              ? "bg-[#120924] border-purple-500/25 text-slate-100"
              : "bg-white border-purple-200 text-slate-900"
          }`}
        >
          <h2 className="text-base font-black">Recent Transactions</h2>

          {transactions.length === 0 ? (
            <p className="text-sm opacity-75 py-8 text-center">
              Abhi koi transaction record nahi hai.
            </p>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, index) => {
                const isCredit = tx?.type !== "Debit";
                return (
                  <div
                    key={tx?.id || index}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                      isDark
                        ? "bg-[#090512] border-purple-500/20"
                        : "bg-purple-50/40 border-purple-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          isCredit
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold">
                          {tx?.note || tx?.type || "Transaction"}
                        </p>
                        <p className="text-[11px] opacity-70">
                          {tx?.id} • {tx?.date || ""}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-sm font-black ${
                        isCredit ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {isCredit ? "+" : "-"}PKR{" "}
                      {Number(tx?.amount || 0).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}