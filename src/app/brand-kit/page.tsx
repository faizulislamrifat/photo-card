"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Crop, Eraser, Palette, RotateCcw, Save, Upload } from "lucide-react";
import { removeImageBackground } from "@/lib/bgRemover";
import { Footer } from "@/components/Footer";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { Navbar } from "@/components/Navbar";
import { TemplatePreviewCanvas } from "@/components/TemplatePreviewCanvas";
import { DEFAULT_BRAND_KIT, getBrandKit, saveBrandKit } from "@/lib/db";
import { BUILTIN_FONTS } from "@/lib/fonts";
import { TEMPLATES } from "@/lib/templates";
import type { BrandKit, LogoBadge, LogoShape } from "@/types/photocard";

export default function BrandKitPage() {
  const [kit, setKit] = useState<BrandKit>(DEFAULT_BRAND_KIT);
  const [savedMsg, setSavedMsg] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [teamCodeInput, setTeamCodeInput] = useState("");
  const [teamMsg, setTeamMsg] = useState("");
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const copyTeamSyncCode = () => {
    const payload = {
      portalName: kit.portalName,
      websiteUrl: kit.websiteUrl,
      footerCta: kit.footerCta,
      logoShape: kit.logoShape,
      logoBadge: kit.logoBadge,
      defaultFont: kit.defaultFont,
      primaryColor: kit.primaryColor,
      accentColor: kit.accentColor,
      highlightColor: kit.highlightColor,
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    navigator.clipboard?.writeText(`PCTEAM:${encoded}`).catch(() => {});
    setTeamMsg("টীম সিঙ্ক কোড কপি হয়েছে! আপনার নিউজরুমের অন্য এডিটরদের পাঠিয়ে দিন।");
    setTimeout(() => setTeamMsg(""), 4000);
  };

  const importTeamSyncCode = async () => {
    try {
      const raw = teamCodeInput.trim().replace(/^PCTEAM:/i, "");
      const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
      const merged: BrandKit = {
        ...kit,
        portalName: String(parsed.portalName || kit.portalName),
        websiteUrl: String(parsed.websiteUrl || kit.websiteUrl),
        footerCta: String(parsed.footerCta || kit.footerCta),
        logoShape: parsed.logoShape || kit.logoShape,
        logoBadge: parsed.logoBadge || kit.logoBadge,
        defaultFont: String(parsed.defaultFont || kit.defaultFont),
        primaryColor: String(parsed.primaryColor || kit.primaryColor),
        accentColor: String(parsed.accentColor || kit.accentColor),
        highlightColor: String(parsed.highlightColor || kit.highlightColor),
      };
      setKit(merged);
      await saveBrandKit(merged);
      setTeamCodeInput("");
      setTeamMsg("টীম ব্র্যান্ড কিট সফলভাবে ইমপোর্ট ও সেভ হয়েছে!");
      setTimeout(() => setTeamMsg(""), 4000);
    } catch {
      setTeamMsg("সঠিক টীম সিঙ্ক কোড নয়।");
    }
  };

  useEffect(() => {
    getBrandKit().then(setKit);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBrandKit(kit);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2600);
  };

  const handleLogoFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setKit((p) => ({ ...p, logoImage: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2A9D8F]/15 px-3 py-0.5 text-xs font-bold text-[#2A9D8F]">
            <Palette className="h-3.5 w-3.5" /> ১-ক্লিক পোর্টাল ব্র্যান্ডিং
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
            আপনার ব্র্যান্ড কিট সেটআপ
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            লোগো, ওয়েবসাইট, ফুটার টেক্সট ও পছন্দের ফন্ট একবার সেভ রাখুন — নতুন কার্ড খুললেই অটো বসে যাবে।
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-[#264653]/12 bg-white p-6 shadow-xs lg:col-span-7 dark:border-white/10 dark:bg-[#13262f]"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold">
                পোর্টাল / পেজের নাম
                <input
                  type="text"
                  value={kit.portalName}
                  onChange={(e) => setKit({ ...kit, portalName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-normal dark:border-white/15 dark:bg-[#0d1b21]"
                />
              </label>

              <label className="block text-xs font-bold">
                ওয়েবসাইট / হ্যান্ডেল
                <input
                  type="text"
                  value={kit.websiteUrl}
                  onChange={(e) => setKit({ ...kit, websiteUrl: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-normal dark:border-white/15 dark:bg-[#0d1b21]"
                />
              </label>
            </div>

            <label className="block text-xs font-bold">
              ডিফল্ট ফুটার CTA টেক্সট
              <input
                type="text"
                value={kit.footerCta}
                onChange={(e) => setKit({ ...kit, footerCta: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-normal dark:border-white/15 dark:bg-[#0d1b21]"
              />
            </label>

            {/* Logo Upload + Crop */}
            <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold">পোর্টাল লোগো</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2A9D8F] px-3 py-1 text-xs font-bold text-white"
                  >
                    <Upload className="h-3.5 w-3.5" /> আপলোড
                  </button>
                  {kit.logoImage && (
                    <>
                      <button
                        type="button"
                        onClick={() => setCropOpen(true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#264653] px-3 py-1 text-xs font-bold text-[#E9C46A]"
                      >
                        <Crop className="h-3.5 w-3.5" /> ক্রপ
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const cleaned = await removeImageBackground(kit.logoImage, 48);
                          setKit((p) => ({ ...p, logoImage: cleaned }));
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F4A261]/25 px-3 py-1 text-xs font-bold text-[#264653] dark:text-[#E9C46A]"
                      >
                        <Eraser className="h-3.5 w-3.5" /> BG রিমুভ
                      </button>
                    </>
                  )}
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => handleLogoFile(e.target.files?.[0])}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="mb-1 block text-[11px] font-semibold text-slate-500">লোগো শেপ</span>
                  <select
                    value={kit.logoShape}
                    onChange={(e) => setKit({ ...kit, logoShape: e.target.value as LogoShape })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                  >
                    <option value="original">আসল</option>
                    <option value="square">চার কোণা</option>
                    <option value="rounded">রাউন্ডেড</option>
                    <option value="circle">গোল</option>
                    <option value="pill">পিল</option>
                  </select>
                </div>
                <div>
                  <span className="mb-1 block text-[11px] font-semibold text-slate-500">লোগো ব্যাজ</span>
                  <select
                    value={kit.logoBadge}
                    onChange={(e) => setKit({ ...kit, logoBadge: e.target.value as LogoBadge })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                  >
                    <option value="none">ব্যাজ ছাড়া</option>
                    <option value="glass">হালকা গ্লাস</option>
                    <option value="white">সাদা ব্যাজ</option>
                    <option value="auto">অটো ব্যাজ</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold">
                ডিফল্ট ফন্ট
                <select
                  value={kit.defaultFont}
                  onChange={(e) => setKit({ ...kit, defaultFont: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                >
                  {BUILTIN_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-bold">
                ব্র্যান্ড হাইলাইট কালার
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={kit.highlightColor}
                    onChange={(e) => setKit({ ...kit, highlightColor: e.target.value })}
                    className="h-9 w-12 cursor-pointer rounded-lg"
                  />
                  <span className="font-mono text-xs">{kit.highlightColor}</span>
                </div>
              </label>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs font-bold dark:bg-white/5">
              <span>নতুন কার্ড খুললেই ব্র্যান্ড কিট অটো প্রয়োগ হবে</span>
              <input
                type="checkbox"
                checked={kit.autoApplyOnNew}
                onChange={(e) => setKit({ ...kit, autoApplyOnNew: e.target.checked })}
                className="h-4 w-4 accent-[#2A9D8F]"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
              >
                <Save className="h-4 w-4" />
                ব্র্যান্ড কিট সেভ করুন
              </button>

              <button
                type="button"
                onClick={() => setKit(DEFAULT_BRAND_KIT)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 dark:border-white/15 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                রিসেট
              </button>

              {savedMsg && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2A9D8F]">
                  <CheckCircle2 className="h-4 w-4" /> সেভ হয়েছে!
                </span>
              )}
            </div>
          </form>

          {/* Live Brand Preview */}
          <div className="rounded-2xl border border-[#264653]/12 bg-white p-5 shadow-xs lg:col-span-5 dark:border-white/10 dark:bg-[#13262f]">
            <p className="mb-3 text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
              লাইভ ব্র্যান্ড কিট প্রিভিউ
            </p>
            <div className="overflow-hidden rounded-xl bg-[#0f1c22]">
              <TemplatePreviewCanvas
                template={TEMPLATES[0]}
                overrides={{
                  portalName: kit.portalName,
                  websiteUrl: kit.websiteUrl,
                  footerCta: kit.footerCta,
                  logoImage: kit.logoImage,
                  logoShape: kit.logoShape,
                  logoBadge: kit.logoBadge,
                  fontFamily: kit.defaultFont,
                  colors: { ...TEMPLATES[0].colors, highlightColor: kit.highlightColor },
                }}
              />
            </div>

            {/* Team / Newsroom Brand Sync Code */}
            <div className="mt-5 space-y-2.5 rounded-xl border border-[#2A9D8F]/25 bg-[#2A9D8F]/5 p-4">
              <p className="text-xs font-extrabold text-[#264653] dark:text-[#E9C46A]">
                🏢 টীম / নিউজরুম ব্র্যান্ড সিঙ্ক (৫ জন এডিটর)
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                এক ক্লিকে আপনার পোর্টালের কালার, ফন্ট ও নাম কোড হিসেবে কপি করে টিমের অন্য এডিটরদের দিন।
              </p>
              <button
                type="button"
                onClick={copyTeamSyncCode}
                className="w-full rounded-xl bg-[#264653] py-2 text-xs font-bold text-[#E9C46A] hover:opacity-95"
              >
                টীম সিঙ্ক কোড কপি করুন
              </button>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={teamCodeInput}
                  onChange={(e) => setTeamCodeInput(e.target.value)}
                  placeholder="PCTEAM:... কোড এখানে পেস্ট করুন"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-white/15 dark:bg-[#0d1b21]"
                />
                <button
                  type="button"
                  onClick={importTeamSyncCode}
                  className="rounded-lg bg-[#2A9D8F] px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  ইমপোর্ট
                </button>
              </div>
              {teamMsg && (
                <p className="text-[11px] font-bold text-[#2A9D8F]">{teamMsg}</p>
              )}
            </div>
          </div>
        </div>
      </main>

      <ImageCropperModal
        open={cropOpen}
        imageSrc={kit.logoImage}
        defaultAspect={1}
        title="ব্র্যান্ড লোগো ক্রপ করুন"
        onClose={() => setCropOpen(false)}
        onApply={(url) => setKit((p) => ({ ...p, logoImage: url }))}
      />

      <Footer />
    </div>
  );
}
