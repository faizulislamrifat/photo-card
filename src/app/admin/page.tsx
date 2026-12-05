"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import type { CouponRecord, LicenseRecord, PaymentOrderRecord, PlanType } from "@/lib/serverStore";
import type { SafeUser } from "@/lib/userAuth";

function formatWhatsAppCustomerUrl(phone: string, key: string, plan: PlanType, customerName: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const intl = digits.startsWith("880") ? digits : digits.startsWith("0") ? `88${digits}` : `880${digits}`;
  const planLabel = plan === "lifetime" ? "লাইফটাইম" : plan === "quarterly" ? "৩ মাস" : "১ মাস";
  const msg = `আসসালামু আলাইকুম ${customerName || ""},\nPhoto Card-এর "${planLabel}" সাবস্ক্রিপশন নেওয়ার জন্য ধন্যবাদ!\n\nআপনার লাইসেন্স কি:\n${key}\n\nওয়েবসাইটে গিয়ে "অ্যাক্টিভ করুন" বাটনে ক্লিক করে কি-টি বসিয়ে আনলিমিটেড ব্যবহার শুরু করুন।`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
}

export default function AdminDashboardPage() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const [licenses, setLicenses] = useState<LicenseRecord[]>([]);
  const [orders, setOrders] = useState<PaymentOrderRecord[]>([]);
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [storageMode, setStorageMode] = useState<"supabase" | "local-json">("local-json");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPct, setNewCouponPct] = useState(20);
  const [resetPasswords, setResetPasswords] = useState<Record<string, string>>({});
  const [loadingData, setLoadingData] = useState(false);
  const [search, setSearch] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [toast, setToast] = useState("");

  // New License Generator Form
  const [plan, setPlan] = useState<PlanType>("monthly");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [trxId, setTrxId] = useState("");
  const [amount, setAmount] = useState(500);
  const [maxDevices, setMaxDevices] = useState(2);
  const [creating, setCreating] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3000);
  };

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/licenses");
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      setLicenses(Array.isArray(data.licenses) ? data.licenses : []);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setUsers(Array.isArray(data.users) ? data.users : []);
      setCoupons(Array.isArray(data.coupons) ? data.coupons : []);
      if (data.storageMode === "supabase" || data.storageMode === "local-json") {
        setStorageMode(data.storageMode);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthed(Boolean(d.authenticated));
        if (d.authenticated) loadData();
      })
      .finally(() => setChecking(false));
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "পাসওয়ার্ড ভুল হয়েছে।");
      return;
    }
    setAuthed(true);
    setPassword("");
    loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
  };

  const handleCreateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          customerName,
          customerPhone,
          paymentMethod,
          trxId,
          amount,
          maxDevices,
        }),
      });
      const data = await res.json();
      if (res.ok && data.record) {
        setLicenses((prev) => [data.record, ...prev]);
        setCustomerName("");
        setCustomerPhone("");
        setTrxId("");
        showToast(`নতুন কি তৈরি হয়েছে: ${data.record.key}`);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (rec: LicenseRecord) => {
    const nextStatus = rec.status === "active" ? "revoked" : "active";
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle-license", id: rec.id, status: nextStatus }),
    });
    if (res.ok) {
      setLicenses((prev) =>
        prev.map((l) => (l.id === rec.id ? { ...l, status: nextStatus } : l))
      );
      showToast(nextStatus === "active" ? "লাইসেন্স চালু হয়েছে" : "লাইসেন্স বন্ধ করা হয়েছে");
    }
  };

  const handleDeleteLicense = async (id: string) => {
    const res = await fetch(`/api/admin/licenses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setLicenses((prev) => prev.filter((l) => l.id !== id));
      showToast("লাইসেন্স মুছে ফেলা হয়েছে");
    }
  };

  const handleApproveOrder = async (orderId: string) => {
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve-order", orderId }),
    });
    const data = await res.json();
    if (res.ok && data.license) {
      showToast(`অর্ডার অ্যাপ্রুভ হয়েছে! কি: ${data.license.key}`);
      loadData();
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject-order", orderId }),
    });
    if (res.ok) {
      showToast("অর্ডার বাতিল করা হয়েছে");
      loadData();
    }
  };

  const handleSetUserPlan = async (userId: string, nextPlan: "free" | PlanType) => {
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set-user-plan", userId, plan: nextPlan }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? data.user : u)));
      showToast(`ইউজারের প্ল্যান আপডেট হয়েছে: ${nextPlan}`);
    }
  };

  const handleResetUserPassword = async (userId: string) => {
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset-user-password", userId }),
    });
    const data = await res.json();
    if (res.ok && data.tempPassword) {
      setResetPasswords((prev) => ({ ...prev, [userId]: data.tempPassword }));
      copyKey(data.tempPassword);
      showToast(`নতুন অস্থায়ী পাসওয়ার্ড তৈরি ও কপি হয়েছে: ${data.tempPassword}`);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create-coupon", code: newCouponCode, discountPct: newCouponPct }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCoupons((prev) => [data.coupon, ...prev]);
      setNewCouponCode("");
      showToast(`কুপন তৈরি হয়েছে: ${data.coupon.code} (${data.coupon.discountPct}% ছাড়)`);
    } else if (data.error) {
      showToast(data.error);
    }
  };

  const copyKey = (key: string) => {
    navigator.clipboard?.writeText(key).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  };

  const stats = useMemo(() => {
    const totalRevenue = licenses.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
    const activeCount = licenses.filter(
      (l) => l.status === "active" && (!l.expiresAt || l.expiresAt > Date.now())
    ).length;
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    return { totalRevenue, activeCount, pendingOrders, totalOrders: orders.length };
  }, [licenses, orders]);

  const filteredLicenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return licenses;
    return licenses.filter(
      (l) =>
        l.key.toLowerCase().includes(q) ||
        l.customerName.toLowerCase().includes(q) ||
        l.customerPhone.toLowerCase().includes(q) ||
        l.trxId.toLowerCase().includes(q)
    );
  }, [licenses, search]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f1c22] text-sm font-bold text-[#E9C46A]">
        অ্যাডমিন প্যানেল লোড হচ্ছে...
      </div>
    );
  }

  // ==================== LOGIN SCREEN ====================
  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#264653] via-[#1a333d] to-[#0f1c22] p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl border border-white/15 bg-white/10 p-7 text-white shadow-2xl backdrop-blur-md"
        >
          <div className="mb-5 flex items-center gap-3">
            <BrandLogo size={42} />
            <div>
              <h1 className="text-lg font-extrabold">Photo Card Admin</h1>
              <p className="text-xs text-[#E9C46A]">পেমেন্ট ও লাইসেন্স ম্যানেজমেন্ট</p>
            </div>
          </div>

          <label className="mb-1.5 block text-xs font-bold text-slate-200">
            অ্যাডমিন পাসওয়ার্ড
          </label>
          <div className="relative mb-4">
            <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#E9C46A]" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="পাসওয়ার্ড লিখুন..."
              className="w-full rounded-xl border border-white/20 bg-black/25 py-2.5 pl-10 pr-10 text-sm text-white outline-none focus:border-[#E9C46A]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
              className="absolute right-2.5 top-2.5 rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-[#E9C46A]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {authError && (
            <p className="mb-3 rounded-xl bg-[#E76F51]/25 px-3 py-2 text-xs font-bold text-[#fca5a5]">
              {authError}
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#E9C46A] py-2.5 text-sm font-extrabold text-[#162a33] shadow-lg transition hover:opacity-95"
          >
            <ShieldCheck className="h-4 w-4" />
            লগইন করুন
          </button>

          <Link
            href="/"
            className="mt-4 block text-center text-xs font-semibold text-[#2A9D8F] hover:underline"
          >
            ← মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </form>
      </div>
    );
  }

  // ==================== ADMIN DASHBOARD ====================
  const pendingOrdersList = orders.filter((o) => o.status === "pending");

  return (
    <div className="min-h-screen bg-[#f4f7f8] text-[#162a33] dark:bg-[#0b1318] dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 shadow-xs dark:border-white/10 dark:bg-[#111c22]">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo size={36} />
              <div>
                <span className="block text-base font-extrabold text-[#264653] dark:text-white">
                  Photo Card <span className="text-[#2A9D8F]">Admin</span>
                </span>
                <span className="block text-[10px] text-slate-500">
                  পেমেন্ট ও লাইসেন্স কি কন্ট্রোল প্যানেল
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold sm:inline-flex ${
                storageMode === "supabase"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
              title={
                storageMode === "supabase"
                  ? "Supabase PostgreSQL ক্লাউড ডেটাবেজ কানেক্টেড"
                  : "লোকাল store.json মোডে চলছে — Vercel-এর জন্য Supabase কানেক্ট করুন"
              }
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  storageMode === "supabase" ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {storageMode === "supabase" ? "Supabase Cloud" : "Local JSON"}
            </span>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
              রিফ্রেশ
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E76F51]/15 px-3 py-1.5 text-xs font-bold text-[#E76F51] hover:bg-[#E76F51]/25"
            >
              <LogOut className="h-3.5 w-3.5" />
              লগআউট
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {toast && (
          <div className="fixed right-4 top-16 z-40 rounded-xl bg-[#264653] px-4 py-2.5 text-xs font-bold text-[#E9C46A] shadow-xl">
            {toast}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "মোট আয়", value: `৳${stats.totalRevenue.toLocaleString("bn-BD")}`, icon: Wallet, color: "#2A9D8F" },
            { label: "সক্রিয় লাইসেন্স", value: stats.activeCount, icon: ShieldCheck, color: "#264653" },
            { label: "পেন্ডিং পেমেন্ট", value: stats.pendingOrders, icon: Clock, color: "#E76F51" },
            { label: "মোট লাইসেন্স কি", value: licenses.length, icon: KeyRound, color: "#F4A261" },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#111c22]"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#264653] dark:text-white">
                    {c.value}
                  </p>
                </div>
                <div
                  style={{ backgroundColor: `${c.color}20`, color: c.color }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Pending Payment Orders Queue */}
        {pendingOrdersList.length > 0 && (
          <section className="rounded-2xl border border-[#E76F51]/35 bg-white p-5 shadow-xs dark:bg-[#111c22]">
            <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#E76F51]">
              <Clock className="h-4 w-4" />
              পেন্ডিং পেমেন্ট রিকোয়েস্ট ({pendingOrdersList.length})
            </h2>
            <div className="space-y-2.5">
              {pendingOrdersList.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="space-y-0.5 text-xs">
                    <p className="font-extrabold text-[#264653] dark:text-white">
                      {ord.customerName} · <span className="text-[#2A9D8F]">{ord.planName} (৳{ord.amount})</span>
                    </p>
                    <p className="text-slate-500">
                      মাধ্যম: <strong className="uppercase">{ord.method}</strong> · মোবাইল:{" "}
                      <span className="font-mono">{ord.customerPhone || "N/A"}</span> · TrxID:{" "}
                      <span className="font-mono font-bold text-[#E76F51]">{ord.trxId || "দেয়নি"}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleApproveOrder(ord.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#2A9D8F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#238579]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      অ্যাপ্রুভ ও কি তৈরি করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectOrder(ord.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#E76F51]/15 px-3 py-2 text-xs font-bold text-[#E76F51] hover:bg-[#E76F51]/25"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      বাতিল
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main 2-Column Area: Generator Form + License List */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Manual License Key Generator */}
          <form
            onSubmit={handleCreateLicense}
            className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4 dark:border-white/10 dark:bg-[#111c22]"
          >
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#264653] dark:text-[#E9C46A]">
              <Plus className="h-4 w-4 text-[#2A9D8F]" />
              নতুন লাইসেন্স কি তৈরি করুন
            </h2>

            <div>
              <label className="mb-1 block text-xs font-bold">প্যাকেজ</label>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { id: "monthly", label: "১ মাস", price: 500 },
                  { id: "quarterly", label: "৩ মাস", price: 1000 },
                  { id: "lifetime", label: "লাইফটাইম", price: 3000 },
                ] as { id: PlanType; label: string; price: number }[]).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPlan(p.id);
                      setAmount(p.price);
                    }}
                    className={`rounded-xl py-2 text-xs font-bold transition ${
                      plan === p.id
                        ? "bg-[#264653] text-[#E9C46A]"
                        : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="গ্রাহকের নাম / পোর্টালের নাম"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
            />

            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="হোয়াটসঅ্যাপ / মোবাইল নম্বর (যেমন 017...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
            />

            <div className="grid grid-cols-2 gap-2">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#0b1318]"
              >
                <option value="bkash">bKash (বিকাশ)</option>
                <option value="nagad">Nagad (নগদ)</option>
                <option value="banglaqr">BanglaQR / রকেট</option>
                <option value="cash">অন্যান্য</option>
              </select>

              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="টাকা (৳)"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-white/15 dark:bg-[#0b1318]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="TrxID (ঐচ্ছিক)"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono uppercase dark:border-white/15 dark:bg-[#0b1318]"
              />
              <input
                type="number"
                min={1}
                max={10}
                value={maxDevices}
                onChange={(e) => setMaxDevices(Number(e.target.value))}
                title="সর্বোচ্চ ডিভাইস"
                placeholder="ডিভাইস লিমিট"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4 text-[#E9C46A]" />
              {creating ? "তৈরি হচ্ছে..." : "লাইসেন্স কি জেনারেট করুন"}
            </button>
          </form>

          {/* All Licenses Table */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8 dark:border-white/10 dark:bg-[#111c22]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#264653] dark:text-white">
                সব লাইসেন্স কি ({filteredLicenses.length})
              </h2>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="কি, নাম, ফোন বা TrxID খুঁজুন..."
                  className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
              </div>
            </div>

            {filteredLicenses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-xs text-slate-500 dark:border-white/10">
                এখনো কোনো লাইসেন্স কি তৈরি করা হয়নি। বাম পাশের ফর্ম থেকে প্রথম কি তৈরি করুন!
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredLicenses.map((rec) => {
                  const expired = Boolean(rec.expiresAt && Date.now() > rec.expiresAt);
                  return (
                    <div
                      key={rec.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="rounded-lg bg-[#264653] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#E9C46A]">
                            {rec.key}
                          </code>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              rec.status === "revoked"
                                ? "bg-[#E76F51]/20 text-[#E76F51]"
                                : expired
                                ? "bg-amber-500/20 text-amber-600"
                                : "bg-[#2A9D8F]/20 text-[#2A9D8F]"
                            }`}
                          >
                            {rec.status === "revoked" ? "বন্ধ" : expired ? "মেয়াদ শেষ" : "সক্রিয়"}
                          </span>
                          <span className="text-[11px] font-bold text-[#264653] dark:text-slate-200">
                            ৳{rec.amount} · {rec.plan === "lifetime" ? "লাইফটাইম" : rec.plan === "quarterly" ? "৩ মাস" : "১ মাস"}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>{rec.customerName}</strong>
                          {rec.customerPhone ? ` · ${rec.customerPhone}` : ""}
                          {rec.trxId ? ` · TrxID: ${rec.trxId}` : ""} · ডিভাইস: {rec.usedDevices.length}/{rec.maxDevices}
                          {rec.expiresAt
                            ? ` · মেয়াদ: ${new Date(rec.expiresAt).toLocaleDateString("bn-BD")}`
                            : " · আজীবন"}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyKey(rec.key)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#264653] hover:bg-slate-100 dark:border-white/15 dark:bg-[#0b1318] dark:text-white"
                          title="কি কপি করুন"
                        >
                          {copiedKey === rec.key ? <Check className="h-3.5 w-3.5 text-[#2A9D8F]" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === rec.key ? "কপিড" : "কপি"}
                        </button>

                        {rec.customerPhone && (
                          <a
                            href={formatWhatsAppCustomerUrl(rec.customerPhone, rec.key, rec.plan, rec.customerName)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-[11px] font-bold text-white hover:opacity-95"
                            title="গ্রাহকের হোয়াটসঅ্যাপে কি পাঠান"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            পাঠান
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(rec)}
                          className={`rounded-lg p-1.5 ${
                            rec.status === "active"
                              ? "text-amber-600 hover:bg-amber-500/15"
                              : "text-[#2A9D8F] hover:bg-[#2A9D8F]/15"
                          }`}
                          title={rec.status === "active" ? "বন্ধ করুন" : "চালু করুন"}
                        >
                          <Ban className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteLicense(rec.id)}
                          className="rounded-lg p-1.5 text-[#E76F51] hover:bg-[#E76F51]/15"
                          title="মুছুন"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Registered Users Management */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#111c22]">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#264653] dark:text-[#E9C46A]">
            <Users className="h-4 w-4 text-[#2A9D8F]" />
            রেজিস্টার্ড ইউজার ({users.length}) — সরাসরি প্রো প্ল্যান চালু/বন্ধ করুন
          </h2>
          {users.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-white/10">
              এখনো কোনো ইউজার সাইন-আপ করেনি।
            </p>
          ) : (
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="text-xs">
                    <p className="font-extrabold text-[#264653] dark:text-white">
                      {u.name}{" "}
                      <span className="ml-1 rounded-full bg-[#2A9D8F]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#2A9D8F]">
                        {u.plan}
                      </span>
                    </p>
                    <p className="text-slate-500">
                      {u.identifier}
                      {u.expiresAt ? ` · মেয়াদ: ${new Date(u.expiresAt).toLocaleDateString("bn-BD")}` : u.plan === "lifetime" ? " · আজীবন" : ""}
                    </p>
                    {resetPasswords[u.id] && (
                      <p className="mt-1 text-[11px] font-bold text-[#E76F51]">
                        নতুন পাসওয়ার্ড:{" "}
                        <code className="rounded bg-[#264653] px-1.5 py-0.5 font-mono text-[#E9C46A]">
                          {resetPasswords[u.id]}
                        </code>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {([
                      { id: "free", label: "ফ্রি" },
                      { id: "monthly", label: "১ মাস" },
                      { id: "quarterly", label: "৩ মাস" },
                      { id: "lifetime", label: "লাইফটাইম" },
                    ] as { id: "free" | PlanType; label: string }[]).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSetUserPlan(u.id, p.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          u.plan === p.id
                            ? "bg-[#264653] text-[#E9C46A]"
                            : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-[#0b1318] dark:text-slate-300 dark:ring-white/10"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleResetUserPassword(u.id)}
                      className="ml-1 rounded-lg bg-[#E76F51]/15 px-2.5 py-1 text-[11px] font-bold text-[#E76F51] hover:bg-[#E76F51]/25"
                      title="নতুন অস্থায়ী পাসওয়ার্ড তৈরি করুন"
                    >
                      পাসওয়ার্ড রিসেট
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Coupon Codes Management */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#111c22]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-extrabold text-[#264653] dark:text-[#E9C46A]">
              ডিসকাউন্ট কুপন কোড ({coupons.length})
            </h2>
            <form onSubmit={handleCreateCoupon} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                required
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                placeholder="কোড (যেমন EID20)"
                className="w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-mono uppercase dark:border-white/15 dark:bg-[#0b1318]"
              />
              <input
                type="number"
                min={5}
                max={80}
                value={newCouponPct}
                onChange={(e) => setNewCouponPct(Number(e.target.value))}
                className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold dark:border-white/15 dark:bg-[#0b1318]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#2A9D8F] px-3.5 py-1.5 text-xs font-bold text-white"
              >
                + কুপন যোগ
              </button>
            </form>
          </div>
          <div className="flex flex-wrap gap-2">
            {coupons.map((cp) => (
              <div
                key={cp.id}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5"
              >
                <code className="font-mono font-extrabold text-[#264653] dark:text-[#E9C46A]">
                  {cp.code}
                </code>
                <span className="rounded bg-[#2A9D8F]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#2A9D8F]">
                  {cp.discountPct}% ছাড়
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch("/api/admin/licenses", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "toggle-coupon", id: cp.id }),
                    });
                    const d = await res.json();
                    if (res.ok && d.coupon) {
                      setCoupons((prev) => prev.map((x) => (x.id === cp.id ? d.coupon : x)));
                    }
                  }}
                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    cp.active ? "bg-[#2A9D8F] text-white" : "bg-slate-300 text-slate-700"
                  }`}
                >
                  {cp.active ? "চালু" : "বন্ধ"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch("/api/admin/licenses", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "delete-coupon", id: cp.id }),
                    });
                    if (res.ok) setCoupons((prev) => prev.filter((x) => x.id !== cp.id));
                  }}
                  className="text-[#E76F51]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
