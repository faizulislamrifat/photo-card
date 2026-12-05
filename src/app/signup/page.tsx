"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Lock, Phone, User, UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { Navbar } from "@/components/Navbar";

export default function SignupPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "অ্যাকাউন্ট তৈরি করা যায়নি।");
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
                নতুন অ্যাকাউন্ট তৈরি করুন
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                একবার লাইসেন্স কি বসালেই সব ডিভাইসে স্থায়ীভাবে সেভ থাকবে
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-slate-200">
                আপনার নাম / পোর্টালের নাম
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#2A9D8F]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: ফয়জুল ইসলাম / দৈনিক বাংলা"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-slate-200">
                মোবাইল নম্বর বা ইমেইল
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#2A9D8F]" />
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
              <label className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-slate-200">
                পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#2A9D8F]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="শক্তিশালী পাসওয়ার্ড দিন"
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
              <UserPlus className="h-4 w-4" />
              {loading ? "তৈরি হচ্ছে..." : "সাইন-আপ করুন"}
            </button>
          </div>

          <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-300">
            ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
            <Link href="/login" className="font-extrabold text-[#2A9D8F] hover:underline">
              লগইন করুন
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
