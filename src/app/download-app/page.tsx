"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Laptop,
  Layers,
  Link2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function DownloadAppPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [guideTab, setGuideTab] = useState<"android" | "ios" | "desktop">("android");
  const [installTip, setInstallTip] = useState("");

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleDirectInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setDeferredPrompt(null);
      }
    } else {
      setInstallTip(
        "আপনার ব্রাউজারের উপরের ডান কোণায় (⋮) মেনু অথবা অ্যাড্রেস বারের ইনস্টল আইকনে ক্লিক করে 'Install App / Add to Home Screen' সিলেক্ট করুন!"
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f8] dark:bg-[#0b1318]">
      <Navbar />

      <main className="flex-1">
        {/* Hero App Showcase */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#264653] via-[#1c3d48] to-[#112730] py-14 text-white sm:py-20">
          <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#2A9D8F]/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-[#E9C46A]/15 blur-3xl" />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E9C46A]/35 bg-[#E9C46A]/12 px-3.5 py-1 text-xs font-bold text-[#E9C46A]">
                <Smartphone className="h-3.5 w-3.5" />
                Android · iPhone · Windows · Mac — সব ডিভাইসে চলে
              </span>

              <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
                <span className="text-[#E9C46A]">Photo Card</span> মোবাইল অ্যাপ —
                এখন আপনার হাতের মুঠোয়!
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                প্লে-স্টোর ছাড়াই ওয়েবসাইট থেকেই মাত্র ১ ক্লিকে ফোনে ইনস্টল করুন। অফলাইন প্রজেক্ট সেভ, ১,০০০+ ইউনিক টেমপ্লেট, ৫ সেকেন্ডে নিউজ লিংক থেকে কার্ড ও আল্ট্রা-HD ডাউনলোড — একদম নেটিভ অ্যাপের মতো দ্রুত অভিজ্ঞতা!
              </p>

              {/* Direct Install CTA */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDirectInstall}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#E9C46A] to-[#F4A261] px-6 py-3.5 text-sm font-extrabold text-[#162a33] shadow-xl transition hover:scale-[1.02]"
                >
                  <Download className="h-5 w-5" />
                  {installed ? "অ্যাপ ইনস্টল সম্পন্ন ✓" : "অ্যাপ ডাউনলোড ও ইনস্টল করুন"}
                </button>

                <Link
                  href="/templates"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/15"
                >
                  ওয়েবে ব্যবহার করুন
                </Link>
              </div>

              {installTip && (
                <div className="rounded-xl border border-[#E9C46A]/40 bg-[#E9C46A]/15 p-3.5 text-xs font-semibold text-[#E9C46A]">
                  {installTip}
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
                {[
                  { icon: Zap, label: "মাত্র ২ MB সাইজ" },
                  { icon: WifiOff, label: "অফলাইনেও চলে" },
                  { icon: ShieldCheck, label: "১০০% নিরাপদ" },
                ].map((b) => (
                  <div
                    key={b.label}
                    className="flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2 font-bold text-slate-100"
                  >
                    <b.icon className="h-4 w-4 text-[#2A9D8F]" />
                    <span>{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Mobile App UI Mockup */}
            <div className="flex justify-center lg:col-span-5">
              <div className="relative w-[290px] rounded-[42px] border-[8px] border-[#0f1c22] bg-[#102027] p-3 shadow-[0_30px_70px_rgba(0,0,0,0.55)] ring-1 ring-white/20">
                {/* Phone Notch */}
                <div className="mx-auto mb-3 h-5 w-28 rounded-full bg-[#070f13]" />

                {/* Mobile App Screen */}
                <div className="space-y-3 rounded-[26px] bg-[#0c171d] p-3 text-white">
                  {/* App Top Bar */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BrandLogo size={26} />
                      <span className="text-xs font-extrabold">
                        Photo <span className="text-[#2A9D8F]">Card</span>
                      </span>
                    </div>
                    <span className="rounded-full bg-[#E9C46A] px-2 py-0.5 text-[9px] font-extrabold text-[#162a33]">
                      APP v2.0
                    </span>
                  </div>

                  {/* Quick Link Bar inside App */}
                  <div className="flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-2 text-[10px] text-white/75">
                    <Link2 className="h-3.5 w-3.5 text-[#E9C46A]" />
                    <span className="truncate">নিউজ লিংক পেস্ট করুন...</span>
                  </div>

                  {/* Mini Rendered Card Preview inside Phone */}
                  <div className="overflow-hidden rounded-2xl border border-[#2A9D8F]/40 bg-gradient-to-b from-[#264653] to-[#132930] p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/samples/news-city.jpg"
                      alt="App Card Preview"
                      className="h-28 w-full rounded-xl object-cover"
                    />
                    <span className="mt-2 inline-block rounded bg-[#E76F51] px-1.5 py-0.5 text-[8px] font-bold">
                      🔴 ব্রেকিং নিউজ
                    </span>
                    <p className="mt-1 text-[11px] font-extrabold leading-snug">
                      <span className="text-[#E9C46A]">মোবাইল থেকেই</span> ৫ সেকেন্ডে তৈরি হচ্ছে প্রফেশনাল ফটো কার্ড!
                    </p>
                  </div>

                  {/* App Quick Action Chips */}
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[9px] font-bold">
                    <div className="rounded-lg bg-[#2A9D8F]/20 py-2 text-[#2A9D8F]">
                      <Sparkles className="mx-auto mb-0.5 h-3.5 w-3.5" />
                      AI শিরোনাম
                    </div>
                    <div className="rounded-lg bg-[#E9C46A]/15 py-2 text-[#E9C46A]">
                      <Layers className="mx-auto mb-0.5 h-3.5 w-3.5" />
                      ১,০০০+ ডিজাইন
                    </div>
                    <div className="rounded-lg bg-[#E76F51]/20 py-2 text-[#E76F51]">
                      <Download className="mx-auto mb-0.5 h-3.5 w-3.5" />
                      HD সেভ
                    </div>
                  </div>
                </div>

                {/* Home Indicator */}
                <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-white/30" />
              </div>
            </div>
          </div>
        </section>

        {/* Step-by-Step Device Install Guide */}
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-[#264653] dark:text-white">
              আপনার ডিভাইসে ইনস্টল করার সহজ নিয়ম
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              মাত্র ১০ সেকেন্ডে আপনার ফোন বা কম্পিউটারে অ্যাপ হিসেবে সেটআপ করে নিন
            </p>
          </div>

          <div className="mb-6 flex justify-center gap-2">
            {([
              { id: "android", label: "Android (Chrome)", icon: Smartphone },
              { id: "ios", label: "iPhone (Safari)", icon: Smartphone },
              { id: "desktop", label: "Windows / Mac", icon: Laptop },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGuideTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  guideTab === tab.id
                    ? "bg-[#264653] text-[#E9C46A] shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-[#111c22] dark:text-slate-300 dark:ring-white/10"
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {(guideTab === "android"
              ? [
                  { step: "১", title: "ওয়েবসাইট ওপেন করুন", desc: "ফোনের Google Chrome ব্রাউজারে Photo Card ওয়েবসাইটটি খুলুন।" },
                  { step: "২", title: "ইনস্টল বাটনে ট্যাপ করুন", desc: "উপরের 'অ্যাপ ডাউনলোড ও ইনস্টল করুন' বাটনে অথবা Chrome মেনু (⋮) → 'Install app'-এ ক্লিক করুন।" },
                  { step: "৩", title: "হোম স্ক্রিন থেকে চালান", desc: "ফোনের হোম স্ক্রিনে Photo Card আইকন চলে আসবে — যেকোনো সময় ১ ট্যাপে খুলুন!" },
                ]
              : guideTab === "ios"
              ? [
                  { step: "১", title: "Safari-তে খুলুন", desc: "আপনার iPhone-এর Safari ব্রাউজারে Photo Card ওয়েবসাইটটি ওপেন করুন।" },
                  { step: "২", title: "Share বাটনে ট্যাপ করুন", desc: "স্ক্রিনের নিচে মাঝখানের Share আইকনে (⬆️) ট্যাপ করে নিচে স্ক্রল করুন।" },
                  { step: "৩", title: "Add to Home Screen", desc: "'Add to Home Screen' সিলেক্ট করে 'Add' চাপলেই অ্যাপটি হোম স্ক্রিনে সেভ হয়ে যাবে!" },
                ]
              : [
                  { step: "১", title: "Chrome বা Edge-এ খুলুন", desc: "কম্পিউটারের Chrome বা Microsoft Edge ব্রাউজারে ওয়েবসাইটটি খুলুন।" },
                  { step: "২", title: "Install আইকনে ক্লিক", desc: "অ্যাড্রেস বারের ডান কোণায় থাকা Install আইকনে (💻) বা উপরের বাটনে ক্লিক করুন।" },
                  { step: "৩", title: "ডেস্কটপ অ্যাপ রেডি!", desc: "Windows Start Menu বা Mac Applications থেকে আলাদা অ্যাপ হিসেবেই চালাতে পারবেন!" },
                ]
            ).map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#111c22]"
              >
                <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#2A9D8F] text-xs font-extrabold text-white">
                  {s.step}
                </span>
                <h3 className="text-sm font-extrabold text-[#264653] dark:text-white">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-[#2A9D8F]/12 p-4 text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
            <CheckCircle2 className="h-4 w-4 text-[#2A9D8F]" />
            অ্যাপ ইনস্টল করলে আপনার সব সেভ করা প্রজেক্ট, ব্র্যান্ড কিট ও প্রো সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে সিঙ্ক থাকবে!
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
