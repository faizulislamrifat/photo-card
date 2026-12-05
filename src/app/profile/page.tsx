"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  KeyRound,
  Lock,
  LogOut,
  Palette,
  Receipt,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Footer } from "@/components/Footer";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { LicenseModal } from "@/components/LicenseModal";
import { Navbar } from "@/components/Navbar";
import type { PaymentOrderRecord } from "@/lib/serverStore";

function compressDataUrl(src: string, size = 320): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      if (!ctx) {
        resolve(src);
        return;
      }
      const sc = Math.max(size / img.naturalWidth, size / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      resolve(c.toDataURL("image/jpeg", 0.84));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refreshUser, logout } = useAuth();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [cropSrc, setCropSrc] = useState("");
  const [cropOpen, setCropOpen] = useState(false);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  // Password Update Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  const [licenseOpen, setLicenseOpen] = useState(false);
  const [orders, setOrders] = useState<PaymentOrderRecord[]>([]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBio(user.bio || "");
      setAvatar(user.avatar || "");
      fetch("/api/auth/profile")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.orders)) setOrders(d.orders);
        })
        .catch(() => {});
    }
  }, [user]);

  const handleAvatarPicked = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result));
      setCropOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr("");
    setProfileMsg("");
    setProfileSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "profile", name, bio, avatar }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileErr(data.error || "আপডেট ব্যর্থ হয়েছে।");
        return;
      }
      await refreshUser();
      setProfileMsg(data.message || "প্রোফাইল আপডেট হয়েছে!");
    } catch {
      setProfileErr("সার্ভারে কানেক্ট করা যায়নি।");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErr("");
    setPassMsg("");
    if (newPassword !== confirmPassword) {
      setPassErr("নতুন পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মেলেনি।");
      return;
    }
    setPassSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "password",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPassErr(data.error || "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPassMsg(data.message || "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!");
    } catch {
      setPassErr("সার্ভারে কানেক্ট করা যায়নি।");
    } finally {
      setPassSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center text-sm font-bold text-[#2A9D8F]">
          প্রোফাইল লোড হচ্ছে...
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="max-w-sm rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-[#111c22]">
            <User className="mx-auto mb-3 h-12 w-12 text-[#2A9D8F]" />
            <h1 className="text-lg font-extrabold text-[#264653] dark:text-white">
              প্রোফাইল দেখতে লগইন করুন
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              লগইন করলে আপনার সাবস্ক্রিপশন, প্রোফাইল ছবি ও পাসওয়ার্ড সবকিছু ম্যানেজ করতে পারবেন।
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Link
                href="/login"
                className="rounded-xl bg-[#2A9D8F] px-5 py-2 text-xs font-bold text-white"
              >
                লগইন করুন
              </Link>
              <Link
                href="/signup"
                className="rounded-xl border border-slate-200 px-5 py-2 text-xs font-bold text-[#264653] dark:border-white/15 dark:text-white"
              >
                সাইন-আপ
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const planName =
    user.plan === "lifetime"
      ? "লাইফটাইম PRO"
      : user.plan === "quarterly"
      ? "৩ মাস PRO"
      : user.plan === "monthly"
      ? "১ মাস PRO"
      : "ফ্রি ট্রায়াল";

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f8] dark:bg-[#0b1318]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {/* Profile Header Card */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#264653] to-[#1e535d] p-6 text-white shadow-lg">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-[#E9C46A]/80 bg-[#142830] shadow-md">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-extrabold text-[#E9C46A]">
                    {(user.name || "U").slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#2A9D8F] text-white shadow-md ring-2 ring-[#264653] transition hover:scale-105"
                title="প্রোফাইল ছবি পরিবর্তন করুন"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleAvatarPicked(e.target.files?.[0])}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold">{user.name}</h1>
                <span className="rounded-full bg-[#E9C46A] px-2.5 py-0.5 text-[10px] font-extrabold text-[#162a33]">
                  {planName}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-white/80">{user.identifier}</p>
              {user.bio && <p className="mt-1 text-xs text-[#E9C46A]/90">{user.bio}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/my-work"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[#E9C46A]" />
              আমার কাজ
            </Link>
            <Link
              href="/brand-kit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <Palette className="h-3.5 w-3.5 text-[#F4A261]" />
              ব্র্যান্ড কিট
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E76F51] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
            >
              <LogOut className="h-3.5 w-3.5" />
              লগআউট
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Profile Info + Avatar + Subscription */}
          <div className="space-y-6 lg:col-span-7">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#111c22]"
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#264653] dark:text-white">
                  <User className="h-4 w-4 text-[#2A9D8F]" />
                  প্রোফাইল তথ্য ও ছবি
                </h2>
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar("")}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E76F51] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> ছবি মুছুন
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold">
                  আপনার নাম / পোর্টালের নাম
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-normal dark:border-white/15 dark:bg-[#0b1318]"
                  />
                </label>

                <label className="block text-xs font-bold">
                  মোবাইল নম্বর / ইমেইল
                  <input
                    type="text"
                    disabled
                    value={user.identifier}
                    className="mt-1 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-normal text-slate-500 dark:border-white/10 dark:bg-white/5"
                  />
                </label>
              </div>

              <label className="block text-xs font-bold">
                পরিচিতি / পোর্টাল ট্যাগলাইন (ঐচ্ছিক)
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="যেমন: সম্পাদক, দৈনিক বাংলা নিউজ"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-normal dark:border-white/15 dark:bg-[#0b1318]"
                />
              </label>

              {profileErr && (
                <p className="rounded-xl bg-[#E76F51]/15 px-3 py-2 text-xs font-bold text-[#E76F51]">
                  {profileErr}
                </p>
              )}
              {profileMsg && (
                <p className="flex items-center gap-1.5 rounded-xl bg-[#2A9D8F]/15 px-3 py-2 text-xs font-bold text-[#2A9D8F]">
                  <CheckCircle2 className="h-4 w-4" /> {profileMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={profileSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {profileSaving ? "সেভ হচ্ছে..." : "প্রোফাইল সেভ করুন"}
              </button>
            </form>

            {/* Subscription Status Card */}
            <div className="rounded-2xl border border-[#2A9D8F]/25 bg-white p-6 shadow-xs dark:bg-[#111c22]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#2A9D8F]">
                    <ShieldCheck className="h-4 w-4" /> সাবস্ক্রিপশন স্ট্যাটাস
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-[#264653] dark:text-white">
                    {planName}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {user.plan === "lifetime"
                      ? "আজীবন আনলিমিটেড HD ডাউনলোড চালু আছে।"
                      : user.expiresAt
                      ? `মেয়াদ শেষ: ${new Date(user.expiresAt).toLocaleDateString("bn-BD")}`
                      : "আনলিমিটেড ডাউনলোড ও প্রো ফিচারের জন্য লাইসেন্স কি অ্যাক্টিভ করুন।"}
                  </p>
                  {user.licenseKey && (
                    <p className="mt-1.5 text-xs">
                      লাইসেন্স কি:{" "}
                      <code className="rounded bg-[#264653] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E9C46A]">
                        {user.licenseKey}
                      </code>
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLicenseOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#264653] px-4 py-2 text-xs font-bold text-[#E9C46A] hover:opacity-95"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    লাইসেন্স অ্যাক্টিভ
                  </button>
                  {user.plan === "free" && (
                    <Link
                      href="/#upgrade"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E76F51] px-4 py-2 text-xs font-bold text-white"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      আপগ্রেড
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Referral & Free Bonus Card */}
            <div className="rounded-2xl border border-[#E9C46A]/45 bg-gradient-to-br from-[#264653] to-[#17303a] p-6 text-white shadow-xs">
              <p className="text-xs font-extrabold text-[#E9C46A]">
                🎁 রেফারেল প্রোগ্রাম — ফ্রি +৫টি HD ডাউনলোড!
              </p>
              <p className="mt-1 text-xs text-white/80">
                নিচের লিংকটি আপনার বন্ধু বা নিউজ পোর্টাল গ্রুপে শেয়ার করুন—লিংকে ঢুকলেই +৫টি বোনাস HD ফটো কার্ড ফ্রি আনলক হবে!
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  readOnly
                  value={`https://photo-card-swart.vercel.app/?ref=PC-${user.id.slice(0, 6).toUpperCase()}`}
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/25 px-3 py-2 font-mono text-xs text-[#E9C46A]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const link = `https://photo-card-swart.vercel.app/?ref=PC-${user.id.slice(0, 6).toUpperCase()}`;
                    navigator.clipboard?.writeText(link).catch(() => {});
                    setProfileMsg("রেফারেল লিংক কপি হয়েছে! এখন বন্ধুদের শেয়ার করুন।");
                  }}
                  className="rounded-xl bg-[#E9C46A] px-4 py-2 text-xs font-extrabold text-[#162a33] hover:opacity-95"
                >
                  লিংক কপি করুন
                </button>
              </div>
            </div>

            {/* Payment & Order History Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#111c22]">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#264653] dark:text-white">
                <Receipt className="h-4 w-4 text-[#2A9D8F]" />
                পেমেন্ট ও অর্ডার হিস্ট্রি ({orders.length})
              </h3>
              {orders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10">
                  এখনো কোনো পেমেন্ট অর্ডার পাওয়া যায়নি।
                </p>
              ) : (
                <div className="space-y-2">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-white/5"
                    >
                      <div>
                        <p className="font-bold text-[#264653] dark:text-white">
                          {ord.planName} · ৳{ord.amount} ({ord.method.toUpperCase()})
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(ord.createdAt).toLocaleDateString("bn-BD")}
                          {ord.trxId ? ` · TrxID: ${ord.trxId}` : ""}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          ord.status === "approved"
                            ? "bg-[#2A9D8F]/20 text-[#2A9D8F]"
                            : ord.status === "rejected"
                            ? "bg-[#E76F51]/20 text-[#E76F51]"
                            : "bg-amber-500/20 text-amber-600"
                        }`}
                      >
                        {ord.status === "approved"
                          ? "অ্যাপ্রুভড"
                          : ord.status === "rejected"
                          ? "বাতিল"
                          : "পেন্ডিং"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Change Password Card */}
          <form
            onSubmit={handleChangePassword}
            className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-white/10 dark:bg-[#111c22]"
          >
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#264653] dark:text-white">
              <Lock className="h-4 w-4 text-[#E76F51]" />
              পাসওয়ার্ড পরিবর্তন করুন
            </h2>

            <div>
              <label className="mb-1 block text-xs font-bold">বর্তমান পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  type={showCur ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="বর্তমান পাসওয়ার্ড লিখুন"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
                <button
                  type="button"
                  onClick={() => setShowCur((v) => !v)}
                  className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-400 hover:text-[#2A9D8F]"
                >
                  {showCur ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="নতুন পাসওয়ার্ড দিন"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-400 hover:text-[#2A9D8F]"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">নতুন পাসওয়ার্ড কনফার্ম করুন</label>
              <input
                type={showNew ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="আবার নতুন পাসওয়ার্ড লিখুন"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
              />
            </div>

            {passErr && (
              <p className="rounded-xl bg-[#E76F51]/15 px-3 py-2 text-xs font-bold text-[#E76F51]">
                {passErr}
              </p>
            )}
            {passMsg && (
              <p className="flex items-center gap-1.5 rounded-xl bg-[#2A9D8F]/15 px-3 py-2 text-xs font-bold text-[#2A9D8F]">
                <CheckCircle2 className="h-4 w-4" /> {passMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={passSaving}
              className="w-full rounded-xl bg-[#264653] py-2.5 text-xs font-extrabold text-[#E9C46A] shadow-sm transition hover:opacity-95 disabled:opacity-60"
            >
              {passSaving ? "আপডেট হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
            </button>
          </form>
        </div>
      </main>

      <Footer />

      <ImageCropperModal
        open={cropOpen}
        imageSrc={cropSrc}
        defaultAspect={1}
        title="প্রোফাইল ছবি ক্রপ করুন"
        onClose={() => setCropOpen(false)}
        onApply={async (croppedUrl) => {
          const compact = await compressDataUrl(croppedUrl, 320);
          setAvatar(compact);
        }}
      />

      <LicenseModal
        open={licenseOpen}
        onClose={() => setLicenseOpen(false)}
        onActivated={() => refreshUser()}
      />
    </div>
  );
}
