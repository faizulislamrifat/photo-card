"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Eye, Film, Palette, Pencil, Search, Sparkles, X } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { TemplatePreviewCanvas } from "@/components/TemplatePreviewCanvas";
import { getBrandKit } from "@/lib/db";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/templates";
import { PLATFORM_SIZE_PRESETS, PLATFORM_TABS, type PlatformKey } from "@/lib/canvasPresets";
import { generateId } from "@/lib/id";
import type { TemplateCategory, TemplateDefinition } from "@/types/photocard";

type SizeFilter = "all" | "square" | "portrait" | "landscape" | "reel" | "ultra";

export default function TemplatesPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"সব" | TemplateCategory>("সব");
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>("all");
  const [sortBy, setSortBy] = useState<"popular" | "name">("popular");
  const [exclusiveOnly, setExclusiveOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [brandPreviewOn, setBrandPreviewOn] = useState(false);
  const [brandPortalName, setBrandPortalName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [brandWebsite, setBrandWebsite] = useState("");

  useEffect(() => {
    getBrandKit()
      .then((kit) => {
        if (!kit) return;
        setBrandPortalName(kit.portalName || "");
        setBrandLogo(kit.logoImage || "");
        setBrandWebsite(kit.websiteUrl || "");
      })
      .catch(() => {});
  }, []);

  const brandOverrides = useMemo(() => {
    if (!brandPreviewOn) return undefined;
    return {
      ...(brandPortalName.trim() ? { portalName: brandPortalName.trim() } : {}),
      ...(brandWebsite.trim() ? { websiteUrl: brandWebsite.trim() } : {}),
      ...(brandLogo ? { logoImage: brandLogo } : {}),
    };
  }, [brandPreviewOn, brandPortalName, brandWebsite, brandLogo]);

  // Preview Modal
  const [previewTpl, setPreviewTpl] = useState<TemplateDefinition | null>(null);
  const [previewBadge, setPreviewBadge] = useState("");
  const [previewFooter, setPreviewFooter] = useState("");
  const [previewPlatform, setPreviewPlatform] = useState<PlatformKey>("facebook");
  const [previewSize, setPreviewSize] = useState<{ w: number; h: number } | null>(null);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { সব: TEMPLATES.length };
    for (const c of TEMPLATE_CATEGORIES) {
      map[c] = TEMPLATES.filter((t) => t.category === c).length;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (exclusiveOnly && !t.layout.startsWith("exclusive-")) return false;
      if (category !== "সব" && t.category !== category) return false;
      if (sizeFilter === "square" && !(t.width === 1200 && t.height === 1200)) return false;
      if (sizeFilter === "portrait" && !(t.width === 1200 && t.height > 1200)) return false;
      if (sizeFilter === "landscape" && !(t.width === 1280 && t.height === 720)) return false;
      if (sizeFilter === "reel" && !(t.width === 1080 && t.height === 1920)) return false;
      if (sizeFilter === "ultra" && !(t.width === 2000)) return false;
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !t.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) =>
      sortBy === "popular" ? b.popularScore - a.popularScore : a.name.localeCompare(b.name, "bn")
    );
  }, [category, search, sizeFilter, sortBy, exclusiveOnly]);

  const visibleTemplates = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const openPreview = (tpl: TemplateDefinition) => {
    setPreviewTpl(tpl);
    setPreviewBadge(tpl.defaultBadge);
    setPreviewFooter(tpl.defaultFooterCta);
    setPreviewSize({ w: tpl.width, h: tpl.height });
  };

  const launchEditor = (
    tpl: TemplateDefinition,
    badge?: string,
    footer?: string,
    size?: { w: number; h: number } | null
  ) => {
    const id = generateId();
    const qs = new URLSearchParams();
    if (badge && badge !== tpl.defaultBadge) qs.set("badge", badge);
    if (footer && footer !== tpl.defaultFooterCta) qs.set("footer", footer);
    if (size && (size.w !== tpl.width || size.h !== tpl.height)) {
      qs.set("w", String(size.w));
      qs.set("h", String(size.h));
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    router.push(`/editor/${tpl.slug}/${id}${suffix}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              টেমপ্লেট গ্যালারি ({TEMPLATES.length})
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              যেকোনো টেমপ্লেট বেছে নিয়ে ১ ক্লিকে এডিট শুরু করুন
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(24);
                }}
                placeholder="১,০০০+ টেমপ্লেট খুঁজুন..."
                className="w-52 rounded-xl border border-[#264653]/15 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#13262f]"
              />
            </div>

            <button
              type="button"
              onClick={() => setBrandPreviewOn((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                brandPreviewOn
                  ? "bg-[#E9C46A] text-[#162a33] shadow-xs"
                  : "border border-[#264653]/15 bg-white text-[#264653] hover:bg-[#E9C46A]/15 dark:border-white/15 dark:bg-[#13262f] dark:text-slate-200"
              }`}
              title="১,০০০ টেমপ্লেটে আপনার নিজের পেজের নাম ও লোগো দেখুন"
            >
              <Palette className="h-3.5 w-3.5" />
              আমার ব্র্যান্ড প্রিভিউ
            </button>

            <Link
              href="/reel-maker"
              className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#E76F51] to-[#F4A261] px-3 py-2 text-xs font-extrabold text-white shadow-xs hover:opacity-95"
            >
              <Film className="h-3.5 w-3.5" />
              ৯:১৬ রিলস মেকার
            </Link>

            <button
              type="button"
              onClick={() => {
                setExclusiveOnly((v) => !v);
                setVisibleCount(24);
              }}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                exclusiveOnly
                  ? "bg-gradient-to-r from-[#2A9D8F] to-[#264653] text-[#E9C46A] shadow-xs"
                  : "border border-[#264653]/15 bg-white text-[#264653] hover:bg-[#E9C46A]/15 dark:border-white/15 dark:bg-[#13262f] dark:text-slate-200"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              এক্সক্লুসিভ সিগনেচার
            </button>

            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value as SizeFilter)}
              className="rounded-xl border border-[#264653]/15 bg-white px-3 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#13262f]"
            >
              <option value="all">সব সাইজ</option>
              <option value="square">১:১ স্কয়ার (1200×1200)</option>
              <option value="portrait">৪:৫ পোর্ট্রেট (1200×1500)</option>
              <option value="landscape">১৬:৯ থাম্বনেইল (1280×720)</option>
              <option value="reel">৯:১৬ রিলস (1080×1920)</option>
              <option value="ultra">আল্ট্রা-HD (2000×2000)</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "popular" | "name")}
              className="rounded-xl border border-[#264653]/15 bg-white px-3 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#13262f]"
            >
              <option value="popular">জনপ্রিয় আগে</option>
              <option value="name">নাম অনুযায়ী</option>
            </select>
          </div>
        </div>

        {/* Live Brand Preview Quick Bar */}
        {brandPreviewOn && (
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E9C46A]/50 bg-[#E9C46A]/10 px-4 py-3">
            <span className="text-xs font-extrabold text-[#264653] dark:text-[#E9C46A]">
              ✨ অটো ব্র্যান্ড প্রিভিউ চালু:
            </span>
            <input
              type="text"
              value={brandPortalName}
              onChange={(e) => setBrandPortalName(e.target.value)}
              placeholder="আপনার পেজের নাম লিখুন..."
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#264653] dark:border-white/15 dark:bg-[#13262f] dark:text-white"
            />
            <Link
              href="/brand-kit"
              className="text-xs font-bold text-[#2A9D8F] hover:underline"
            >
              লোগো সেট করুন →
            </Link>
          </div>
        )}

        {/* Category Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(["সব", ...TEMPLATE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setVisibleCount(24);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? "bg-[#264653] text-[#E9C46A] shadow-xs"
                  : "bg-white text-[#264653]/80 ring-1 ring-[#264653]/12 hover:bg-[#2A9D8F]/10 dark:bg-[#13262f] dark:text-slate-200 dark:ring-white/10"
              }`}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </button>
          ))}
        </div>

        {/* Template Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-white/15">
            এই ফিল্টারে কোনো টেমপ্লেট পাওয়া যায়নি।
          </div>
        ) : (
          <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTemplates.map((tpl) => (
              <div
                key={tpl.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#264653]/12 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#13262f]"
              >
                <div
                  onClick={() => launchEditor(tpl)}
                  className="relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden bg-[#172634]"
                >
                  <TemplatePreviewCanvas
                    template={tpl}
                    overrides={brandOverrides}
                    className={
                      tpl.width === tpl.height
                        ? "h-full w-full object-cover"
                        : "max-h-full max-w-full object-contain"
                    }
                  />

                  {/* Hover quick action overlay matching reference */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-black/45 opacity-0 backdrop-blur-[1.5px] transition-opacity duration-200 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        launchEditor(tpl);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-[#264653] shadow-lg transition hover:scale-105"
                    >
                      <Pencil className="h-4 w-4 text-[#2A9D8F]" />
                      এডিট করুন
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPreview(tpl);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-black/40 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-black/60"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      প্রিভিউ
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-base font-extrabold text-[#264653] dark:text-white">
                        {tpl.name}
                      </h3>
                      {tpl.layout.startsWith("exclusive-") ? (
                        <span className="shrink-0 rounded-full bg-gradient-to-r from-[#264653] to-[#2A9D8F] px-2 py-0.5 text-[10px] font-extrabold text-[#E9C46A]">
                          ✦ ইউনিক
                        </span>
                      ) : tpl.popularScore >= 95 ? (
                        <span className="shrink-0 rounded-full bg-[#E76F51]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#E76F51]">
                          🔥 ভাইরাল
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {tpl.category} · {tpl.width}×{tpl.height} px
                      {tpl.supportsSplitPhoto ? " · ২-ছবি স্প্লিট" : ""}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {PLATFORM_TABS.map((pt) => (
                        <span
                          key={pt.id}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300"
                        >
                          {pt.short}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => openPreview(tpl)}
                      className="text-xs font-bold text-slate-600 transition hover:text-[#2A9D8F] dark:text-slate-300"
                    >
                      প্রিভিউ
                    </button>
                    <button
                      type="button"
                      onClick={() => launchEditor(tpl)}
                      className="rounded-lg bg-[#2A9D8F] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#238579]"
                    >
                      এডিট করুন
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                দেখানো হচ্ছে {visibleTemplates.length} / {filtered.length} টি টেমপ্লেট
              </p>
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#264653] px-6 py-3 text-sm font-extrabold text-[#E9C46A] shadow-md transition hover:scale-[1.02] hover:opacity-95"
              >
                <Sparkles className="h-4 w-4" />
                আরও ২৪টি টেমপ্লেট দেখুন (বাকি {filtered.length - visibleCount} টি)
              </button>
            </div>
          )}
          </>
        )}
      </main>

      {/* Live Preview Modal with Pre-Edit Controls */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative grid max-h-[90vh] w-full max-w-4xl gap-6 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:grid-cols-12 dark:bg-[#13262f]">
            <button
              type="button"
              onClick={() => setPreviewTpl(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center justify-center rounded-2xl bg-[#0f1c22] p-4 md:col-span-7">
              <TemplatePreviewCanvas
                template={{
                  ...previewTpl,
                  width: previewSize?.w ?? previewTpl.width,
                  height: previewSize?.h ?? previewTpl.height,
                }}
                overrides={{ badgeText: previewBadge, footerCta: previewFooter }}
                className="max-h-[500px] w-auto rounded-lg"
              />
            </div>

            <div className="flex flex-col justify-between space-y-4 md:col-span-5">
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#2A9D8F]/15 px-3 py-0.5 text-xs font-bold text-[#2A9D8F]">
                  {previewTpl.category} · {previewSize?.w ?? previewTpl.width}×{previewSize?.h ?? previewTpl.height} px
                </span>
                <h2 className="text-xl font-extrabold text-[#264653] dark:text-white">
                  {previewTpl.name}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {previewTpl.description}
                </p>

                {/* Platform Format Selector */}
                <div className="rounded-xl border border-[#2A9D8F]/25 bg-slate-50 p-3 dark:bg-white/5">
                  <p className="mb-2 text-[11px] font-extrabold text-[#264653] dark:text-[#E9C46A]">
                    কোন প্ল্যাটফর্মের ফরম্যাটে বানাবেন? (ক্লিক করে দেখুন)
                  </p>
                  <div className="mb-2 flex flex-wrap gap-1">
                    {PLATFORM_TABS.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setPreviewPlatform(pt.id)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                          previewPlatform === pt.id
                            ? "bg-[#264653] text-[#E9C46A]"
                            : "bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-[#0d1b21] dark:text-slate-300 dark:ring-white/10"
                        }`}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid max-h-36 grid-cols-1 gap-1 overflow-y-auto">
                    {PLATFORM_SIZE_PRESETS.filter((p) => p.platform === previewPlatform).map((preset) => {
                      const active =
                        previewSize?.w === preset.width && previewSize?.h === preset.height;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setPreviewSize({ w: preset.width, h: preset.height })}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold transition ${
                            active
                              ? "bg-[#2A9D8F] text-white"
                              : "bg-white text-[#264653] hover:bg-[#2A9D8F]/10 dark:bg-[#0d1b21] dark:text-slate-200"
                          }`}
                        >
                          <span>{preset.label}</span>
                          <span className="font-mono text-[10px] opacity-80">
                            {preset.width}×{preset.height} ({preset.ratio})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pre-edit inputs */}
                <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-white/10">
                  <label className="block text-xs font-bold">
                    ক্যাটাগরি ব্যাজ (প্রি-এডিট)
                    <input
                      type="text"
                      value={previewBadge}
                      onChange={(e) => setPreviewBadge(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                    />
                  </label>
                  <label className="block text-xs font-bold">
                    ফুটার CTA (প্রি-এডিট)
                    <input
                      type="text"
                      value={previewFooter}
                      onChange={(e) => setPreviewFooter(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                    />
                  </label>
                </div>
              </div>

              <button
                type="button"
                onClick={() => launchEditor(previewTpl, previewBadge, previewFooter, previewSize)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] py-3 text-sm font-bold text-white shadow-md hover:opacity-95"
              >
                <Sparkles className="h-4 w-4 text-[#E9C46A]" />
                এই ফরম্যাটে এডিট করুন ({previewSize?.w ?? previewTpl.width}×{previewSize?.h ?? previewTpl.height})
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
