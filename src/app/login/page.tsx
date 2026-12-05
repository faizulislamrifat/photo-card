"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { Navbar } from "@/components/Navbar";
import { getWhatsAppUrl } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // In-app OTP Password Reset state
  const [resetMode, setResetMode] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [otpPreview, setOtpPreview] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetMsg, setResetMsg] = useState("");

  const handleRequestOtp = async () => {
    setError("");
    setResetMsg("");
    if (!identifier.trim()) {
      setError("আগে আপনার রেজিস্টার্ড মোবাইল নম্বর বা ইমেইল লিখুন।");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "OTP পাঠানো যায়নি।");
        return;
      }
      setResetToken(data.resetToken);
      setOtpPreview(data.otpPreview || "");
      setResetMsg(data.message || "OTP তৈরি হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async () => {
    setError("");
    setResetMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", resetToken, code: otpCode, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "রিসেট ব্যর্থ হয়েছে।");
        return;
      }
      setResetMsg(data.message || "পাসওয়ার্ড পরিবর্তন হয়েছে!");
      setPassword("");
      setTimeout(() => {
        setResetMode(false);
        setResetToken("");
        setOtpCode("");
        setNewPassword("");
      }, 1800);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "লগইন ব্যর্থ হয়েছে।");
        return;
      }
      await refreshUser();
      router.push("/templates");
    } catch {
      setError("সার্ভারে কানেক্ট করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f8] dark:bg-[#0b1318]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center p-4">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-3xl border border-[#264653]/12 bg-white p-7 shadow-xl dark:border-white/10 dark:bg-[#111c22]"
        >
          <div className="mb-6 flex items-center gap-3">
            <BrandLogo size={42} />
            <div>
              <h1 className="text-xl font-extrabold text-[#264653] dark:text-white">
                অ্যাকাউন্টে লগইন করুন
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                যেকোনো ডিভাইসে আপনার প্রো সাবস্ক্রিপশন অটো চালু থাকবে
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-slate-200">
                মোবাইল নম্বর বা ইমেইল
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#2A9D8F]" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="যেমন: 017XXXXXXXX বা email@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold text-[#264653] dark:text-slate-200">
                  পাসওয়ার্ড
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode((v) => !v);
                    setError("");
                    setResetMsg("");
                  }}
                  className="text-[11px] font-bold text-[#E76F51] hover:underline"
                >
                  {resetMode ? "লগইনে ফিরুন" : "পাসওয়ার্ড ভুলে গেছেন?"}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#2A9D8F]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-2.5 rounded-lg p-1 text-slate-400 hover:text-[#2A9D8F]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {resetMode && (
              <div className="space-y-3 rounded-2xl border border-[#2A9D8F]/30 bg-[#2A9D8F]/5 p-4">
                <p className="text-xs font-extrabold text-[#264653] dark:text-[#E9C46A]">
                  🔐 ইন-অ্যাপ OTP পাসওয়ার্ড রিসেট
                </p>
                {!resetToken ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleRequestOtp}
                    className="w-full rounded-xl bg-[#264653] py-2 text-xs font-bold text-[#E9C46A]"
                  >
                    {loading ? "চেক করা হচ্ছে..." : "৬ ডিজিটের ভেরিফিকেশন কোড নিন"}
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    {otpPreview && (
                      <p className="rounded-lg bg-[#E9C46A]/25 px-3 py-1.5 text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
                        আপনার ভেরিফিকেশন কোড: <span className="font-mono text-sm">{otpPreview}</span>
                      </p>
                    )}
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="৬ ডিজিটের কোড লিখুন"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
                    />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
                    />
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleConfirmReset}
                      className="w-full rounded-xl bg-[#2A9D8F] py-2 text-xs font-extrabold text-white"
                    >
                      {loading ? "সেভ হচ্ছে..." : "নতুন পাসওয়ার্ড সেট করুন"}
                    </button>
                  </div>
                )}
                {resetMsg && <p className="text-xs font-bold text-[#2A9D8F]">{resetMsg}</p>}
                <a
                  href={getWhatsAppUrl(`পাসওয়ার্ড রিসেট সাহায্য: ${identifier}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[10px] font-semibold text-slate-500 hover:underline"
                >
                  অথবা হোয়াটসঅ্যাপ সাপোর্টে যোগাযোগ করুন →
                </a>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-[#E76F51]/15 px-3.5 py-2.5 text-xs font-bold text-[#E76F51]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] py-3 text-sm font-extrabold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
            </button>
          </div>

          <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-300">
            নতুন ইউজার?{" "}
            <Link
              href="/signup"
              className="inline-flex items-center gap-1 font-extrabold text-[#2A9D8F] hover:underline"
            >
              ফ্রি অ্যাকাউন্ট তৈরি করুন <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
