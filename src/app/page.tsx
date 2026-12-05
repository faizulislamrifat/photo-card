"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Crop,
  Download,
  KeyRound,
  Layers,
  Link2,
  Palette,
  Sparkles,
  Type,
  Wand2,
  WifiOff,
  Zap,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { LicenseModal } from "@/components/LicenseModal";
import { PaymentModal, type SelectedPlan } from "@/components/PaymentModal";
import { Navbar } from "@/components/Navbar";
import { TemplatePreviewCanvas } from "@/components/TemplatePreviewCanvas";
import { TEMPLATES } from "@/lib/templates";
import { generateId } from "@/lib/id";

const HERO_DEMOS = [
  TEMPLATES[0], // Charcoal Teal Classic
  TEMPLATES[4], // Breaking Coral Alert
  TEMPLATES[11], // Quote Teal Editorial
  TEMPLATES[8], // 2-Panel Split Thumbnail
];

const FEATURES = [
  {
    icon: Link2,
    title: "নিউজ লিংক থেকে অটো কার্ড",
    desc: "যেকোনো বাংলা বা ইংরেজি পোর্টালের লিংক পেস্ট করলেই শিরোনাম, ছবি ও সোর্স অটো লোড হয়।",
    color: "#2A9D8F",
  },
  {
    icon: Palette,
    title: "১-ক্লিক ব্র্যান্ড কিট",
    desc: "আপনার পোর্টালের লোগো, ফন্ট, কালার ও ফুটার একবার সেভ রাখলে প্রতিবার অটো বসে যাবে।",
    color: "#264653",
  },
  {
    icon: Crop,
    title: "ইন-বিল্ট ইমেজ ক্রপার",
    desc: "লোগো বা নিউজের ছবি এডিটরের ভেতরেই ১:১, ১৬:৯ বা ৪:৫ রেশিওতে নিখুঁতভাবে ক্রপ করুন।",
    color: "#E76F51",
  },
  {
    icon: Layers,
    title: "ব্যাচ (Bulk) জেনারেশন",
    desc: "একসাথে ১০টি নিউজ লিংক পেস্ট করে কয়েক সেকেন্ডেই সবগুলো ফটো কার্ড তৈরি করুন।",
    color: "#F4A261",
  },
  {
    icon: Type,
    title: "২২+ ফন্ট ও কাস্টম ফন্ট",
    desc: "হিন্দ শিলিগুড়ি, নোটো সেরিফ, বালু দা সহ নিজের .ttf/.otf/.woff2 ফন্ট আপলোডের সুবিধা।",
    color: "#2A9D8F",
  },
  {
    icon: Wand2,
    title: "স্মার্ট ওয়ার্ড হাইলাইট",
    desc: "শিরোনামের যেকোনো শব্দে ক্লিক করে আলাদা রঙে হাইলাইট করুন, একদম ১ সেকেন্ডে।",
    color: "#E9C46A",
  },
  {
    icon: WifiOff,
    title: "অফলাইন অটো-সেভ (৬০ প্রজেক্ট)",
    desc: "ব্রাউজারের IndexedDB-তে ছবি ও লোগোসহ আপনার সব কাজ স্বয়ংক্রিয়ভাবে সেভ থাকে।",
    color: "#264653",
  },
  {
    icon: Download,
    title: "আল্ট্রা-HD PNG/JPG/WebP",
    desc: "১২০০px থেকে শুরু করে ২০০০×২০০০px পর্যন্ত ক্রিস্টাল ক্লিয়ার রেজোলিউশনে ডাউনলোড।",
    color: "#E76F51",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [newsUrl, setNewsUrl] = useState("");
  const [heroIdx, setHeroIdx] = useState(0);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);

  const popularTemplates = [...TEMPLATES]
    .sort((a, b) => b.popularScore - a.popularScore)
    .slice(0, 8);

  const handleQuickStart = (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateId();
    const slug = HERO_DEMOS[heroIdx]?.slug || TEMPLATES[0].slug;
    if (newsUrl.trim()) {
      router.push(`/editor/${slug}/${id}?url=${encodeURIComponent(newsUrl.trim())}`);
    } else {
      router.push(`/editor/${slug}/${id}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ==================== HERO SECTION ==================== */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#264653] via-[#1f3b46] to-[#17303a] py-14 text-white sm:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2A9D8F]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#E9C46A]/15 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E9C46A]/35 bg-[#E9C46A]/12 px-3.5 py-1 text-xs font-bold text-[#E9C46A]">
                <Zap className="h-3.5 w-3.5" />
                লগইন লাগবে না · ৩ বার ফ্রি ট্রায়াল · আল্ট্রা-HD এক্সপোর্ট
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                নিউজ লিংক দিন,{" "}
                <span className="text-[#E9C46A]">৫ সেকেন্ডে</span> প্রফেশনাল{" "}
                <span className="text-[#2A9D8F]">Photo Card</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                বাংলা ও ইংরেজি নিউজ পোর্টাল, ফেসবুক পেজ ও ইউটিউব চ্যানেলের জন্য অল-ইন-ওয়ান ফটো কার্ড স্টুডিও। অটো লিংক ফেচ, ব্র্যান্ড কিট, ইমেজ ক্রপার, স্প্লিট থাম্বনেইল, কোট কার্ড ও ব্যাচ জেনারেশন — সব এক জায়গায়।
              </p>

              {/* Quick URL Auto-Fetch Form */}
              <form
                onSubmit={handleQuickStart}
                className="flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md sm:flex-row"
              >
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#E9C46A]" />
                  <input
                    type="url"
                    value={newsUrl}
                    onChange={(e) => setNewsUrl(e.target.value)}
                    placeholder="এখানে যেকোনো নিউজের লিংক পেস্ট করুন..."
                    className="w-full rounded-xl bg-white px-10 py-3 text-sm text-[#162a33] outline-none placeholder:text-slate-400"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E76F51] to-[#F4A261] px-6 py-3 text-sm font-extrabold text-white shadow-lg transition hover:opacity-95"
                >
                  কার্ড বানান
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200">
                <Link
                  href="/templates"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2A9D8F] px-4 py-2 font-bold text-white hover:bg-[#24897d]"
                >
                  সব টেমপ্লেট দেখুন ({TEMPLATES.length})
                </Link>
                <Link
                  href="/batch"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/5 px-4 py-2 font-bold text-white hover:bg-white/15"
                >
                  <Layers className="h-3.5 w-3.5 text-[#E9C46A]" />
                  ব্যাচ জেনারেটর
                </Link>
                <Link
                  href="/brand-kit"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/5 px-4 py-2 font-bold text-white hover:bg-white/15"
                >
                  <Palette className="h-3.5 w-3.5 text-[#F4A261]" />
                  ব্র্যান্ড কিট সেটআপ
                </Link>
              </div>
            </div>

            {/* Interactive Live Card Showcase */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/8 p-4 shadow-2xl backdrop-blur-md">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#E9C46A]">
                    লাইভ প্রিভিউ: {HERO_DEMOS[heroIdx].name}
                  </span>
                  <div className="flex gap-1">
                    {HERO_DEMOS.map((d, i) => (
                      <button
                        key={d.slug}
                        type="button"
                        onClick={() => setHeroIdx(i)}
                        className={`h-2 rounded-full transition-all ${
                          i === heroIdx ? "w-6 bg-[#E9C46A]" : "w-2 bg-white/35"
                        }`}
                        aria-label={d.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl bg-[#0f1c22] shadow-xl">
                  <TemplatePreviewCanvas template={HERO_DEMOS[heroIdx]} className="max-h-[380px]" />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-white/75">
                    {HERO_DEMOS[heroIdx].width} × {HERO_DEMOS[heroIdx].height} px · {HERO_DEMOS[heroIdx].category}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/editor/${HERO_DEMOS[heroIdx].slug}/${generateId()}`)
                    }
                    className="rounded-lg bg-[#E9C46A] px-3 py-1.5 text-xs font-extrabold text-[#162a33] hover:opacity-95"
                  >
                    এটি এডিট করুন →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== HOW IT WORKS (3 STEPS) ==================== */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              মাত্র ৩ ধাপে রেডি নিউজ ফটো কার্ড
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              ফটোশপ বা ডিজাইন অভিজ্ঞতা ছাড়াই প্রতিদিন শত শত কার্ড বানান
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                step: "০১",
                title: "নিউজ লিংক পেস্ট করুন",
                desc: "যেকোনো নিউজ পোর্টালের লিংক দিলেই শিরোনাম ও ফিচার্ড ছবি স্বয়ংক্রিয়ভাবে বসে যাবে।",
                accent: "#2A9D8F",
              },
              {
                step: "০২",
                title: "টেমপ্লেট ও স্টাইল কাস্টমাইজ",
                desc: "শব্দ হাইলাইট, লোগো ক্রপ, ফন্ট ও ব্র্যান্ড কিট দিয়ে মনের মতো সাজিয়ে নিন।",
                accent: "#F4A261",
              },
              {
                step: "০৩",
                title: "১ ক্লিকে HD ডাউনলোড",
                desc: "ফেসবুক, ইনস্টাগ্রাম বা ইউটিউবের জন্য PNG, JPG বা WebP ফরম্যাটে সেভ করুন।",
                accent: "#E76F51",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#264653]/10 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#13262f]"
              >
                <span
                  style={{ backgroundColor: item.accent }}
                  className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                >
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-[#264653] dark:text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== CORE FEATURES ==================== */}
        <section className="bg-[#264653]/5 py-14 dark:bg-white/[0.02]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
                কেন Photo Card সবচেয়ে আলাদা?
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                নিউজরুমের প্রতিটি প্রয়োজনের কথা ভেবে তৈরি আধুনিক ফিচারসমূহ
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-2xl border border-[#264653]/10 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#13262f]"
                  >
                    <div
                      style={{ backgroundColor: `${f.color}20`, color: f.color }}
                      className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-bold text-[#264653] dark:text-white">{f.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== POPULAR TEMPLATES ==================== */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
                জনপ্রিয় টেমপ্লেটসমূহ
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                জাতীয়, ব্রেকিং, কোট, প্রশ্নোত্তর, স্প্লিট থাম্বনেইল ও রিলস — সব রেডিমেড
              </p>
            </div>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#264653] px-4 py-2 text-xs font-bold text-[#E9C46A] hover:opacity-95"
            >
              সব টেমপ্লেট দেখুন <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {popularTemplates.slice(0, 6).map((tpl) => (
              <div
                key={tpl.slug}
                onClick={() => router.push(`/editor/${tpl.slug}/${generateId()}`)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-[#264653]/12 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#13262f]"
              >
                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#172634]">
                  <TemplatePreviewCanvas
                    template={tpl}
                    className={
                      tpl.width === tpl.height
                        ? "h-full w-full object-cover"
                        : "max-h-full max-w-full object-contain"
                    }
                  />
                </div>
                <div className="p-4">
                  <h3 className="truncate text-base font-extrabold text-[#264653] dark:text-white">
                    {tpl.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {tpl.category} · {tpl.width}×{tpl.height} px
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
                    <Link
                      href="/templates"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-bold text-slate-600 hover:text-[#2A9D8F] dark:text-slate-300"
                    >
                      প্রিভিউ
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/editor/${tpl.slug}/${generateId()}`);
                      }}
                      className="rounded-lg bg-[#2A9D8F] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#238579]"
                    >
                      এডিট করুন
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== PRICING / UPGRADE (#upgrade) ==================== */}
        <section id="upgrade" className="bg-gradient-to-b from-[#264653]/8 to-transparent py-16 dark:from-white/[0.03]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E76F51]/15 px-3 py-1 text-xs font-bold text-[#E76F51]">
                <Sparkles className="h-3.5 w-3.5" /> সহজ ও সাশ্রয়ী প্যাকেজ
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
                আপনার নিউজরুমের জন্য সেরা প্ল্যান বেছে নিন
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                শুরুতেই ৩টি ফ্রি HD ডাউনলোড · কোনো অ্যাকাউন্ট বা লগইন ছাড়াই
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  name: "মাসিক প্যাকেজ",
                  price: "৫০০ টাকা",
                  amount: 500,
                  duration: "১ মাস",
                  highlight: false,
                  perks: ["২৫০টি পর্যন্ত HD ফটোকার্ড", "সব টেমপ্লেট ও ব্র্যান্ড কিট", "কাস্টম ফন্ট, ক্রপার ও BG রিমুভার"],
                },
                {
                  name: "জনপ্রিয় পছন্দ",
                  price: "১,০০০ টাকা",
                  amount: 1000,
                  duration: "৩ মাস",
                  highlight: true,
                  perks: ["আনলিমিটেড HD ফটোকার্ড", "ব্যাচ (Bulk) জেনারেটর আনলক", "সব প্রিমিয়াম ফ্রেম ও প্রায়োরিটি সাপোর্ট"],
                },
                {
                  name: "লাইফটাইম প্যাকেজ",
                  price: "৩,০০০ টাকা",
                  amount: 3000,
                  duration: "এককালীন পেমেন্ট",
                  highlight: false,
                  perks: ["আজীবন আনলিমিটেড ফটোকার্ড", "চাহিদা অনুযায়ী কাস্টম টেমপ্লেট", "ভবিষ্যতের সব আপডেট একদম ফ্রি"],
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`relative flex flex-col justify-between rounded-2xl border p-6 ${
                    plan.highlight
                      ? "border-[#2A9D8F] bg-[#264653] text-white shadow-xl"
                      : "border-[#264653]/15 bg-white text-[#264653] dark:border-white/10 dark:bg-[#13262f] dark:text-white"
                  }`}
                >
                  {plan.highlight && (
                    <span className="absolute -top-3 right-5 rounded-full bg-[#E9C46A] px-3 py-0.5 text-[11px] font-extrabold text-[#162a33]">
                      সবচেয়ে জনপ্রিয়
                    </span>
                  )}
                  <div>
                    <p className="text-xs font-bold opacity-75">{plan.duration}</p>
                    <h3 className="mt-1 text-lg font-extrabold">{plan.name}</h3>
                    <p className="mt-3 text-3xl font-extrabold text-[#2A9D8F]">{plan.price}</p>
                    <ul className="mt-5 space-y-2.5 text-xs">
                      {plan.perks.map((p) => (
                        <li key={p} className="flex items-center gap-2">
                          <Check className="h-4 w-4 shrink-0 text-[#E9C46A]" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPlan({
                        name: plan.name,
                        priceLabel: plan.price,
                        amount: plan.amount,
                        duration: plan.duration,
                      })
                    }
                    className={`mt-6 w-full rounded-xl py-2.5 text-xs font-extrabold transition ${
                      plan.highlight
                        ? "bg-[#E9C46A] text-[#162a33] hover:opacity-95"
                        : "bg-[#2A9D8F] text-white hover:bg-[#238579]"
                    }`}
                  >
                    অর্ডার / পেমেন্ট করুন
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setLicenseOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#264653]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#264653] shadow-xs hover:bg-slate-50 dark:border-white/15 dark:bg-[#13262f] dark:text-[#E9C46A]"
              >
                <KeyRound className="h-4 w-4 text-[#2A9D8F]" />
                ইতিমধ্যে লাইসেন্স কি আছে? অ্যাক্টিভ করুন (ডেমো: PC-PRO-2026-DEMO)
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <LicenseModal open={licenseOpen} onClose={() => setLicenseOpen(false)} />
      <PaymentModal
        plan={selectedPlan}
        onClose={() => setSelectedPlan(null)}
        onOpenLicense={() => setLicenseOpen(true)}
      />
    </div>
  );
}
