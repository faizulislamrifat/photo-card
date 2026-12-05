"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Download, ExternalLink, Layers, Loader2, Sparkles } from "lucide-react";
import { Footer } from "@/components/Footer";
import { LicenseModal } from "@/components/LicenseModal";
import { Navbar } from "@/components/Navbar";
import { TemplatePreviewCanvas } from "@/components/TemplatePreviewCanvas";
import { renderPhotoCardToCanvas } from "@/lib/canvasRenderer";
import {
  DEFAULT_LICENSE,
  getBrandKit,
  getLicenseState,
  incrementDownloadCount,
  saveProject,
} from "@/lib/db";
import { createProjectFromTemplate, smartSuggestHeadline } from "@/lib/projectFactory";
import { getTemplateBySlug, TEMPLATES } from "@/lib/templates";
import { generateId } from "@/lib/id";
import type { LicenseState, PhotoCardState } from "@/types/photocard";

interface BatchItem {
  id: string;
  input: string;
  status: "done" | "error";
  error?: string;
  card?: PhotoCardState;
}

export default function BatchGeneratorPage() {
  const router = useRouter();
  const [rawLines, setRawLines] = useState("");
  const [selectedSlug, setSelectedSlug] = useState(TEMPLATES[0].slug);
  const [running, setRunning] = useState(false);
  const [items, setItems] = useState<BatchItem[]>([]);
  const [license, setLicense] = useState<LicenseState>(DEFAULT_LICENSE);
  const [licenseOpen, setLicenseOpen] = useState(false);

  useEffect(() => {
    setLicense(getLicenseState());
  }, []);

  const template = getTemplateBySlug(selectedSlug);

  const handleGenerate = async () => {
    const lines = rawLines
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 10);
    if (lines.length === 0) return;

    setRunning(true);
    const kit = await getBrandKit();
    const results: BatchItem[] = [];

    for (const line of lines) {
      const id = generateId();
      const isUrl = /^https?:\/\//i.test(line);

      if (isUrl) {
        try {
          const res = await fetch("/api/scrape", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: line }),
          });
          const data = await res.json();
          if (!res.ok) {
            results.push({ id, input: line, status: "error", error: data.error || "ফেচ ব্যর্থ" });
            continue;
          }
          const suggested = smartSuggestHeadline(data.title || line);
          const card = createProjectFromTemplate(template, id, kit, {
            name: (data.title || "ব্যাচ কার্ড").slice(0, 40),
            sourceUrl: data.url,
            headline: suggested.shortHeadline,
            highlightedWords: suggested.suggestedHighlights,
            mainImage: data.proxiedImage || "",
            websiteUrl: data.domain || kit.websiteUrl,
          });
          results.push({ id, input: line, status: "done", card });
        } catch {
          results.push({ id, input: line, status: "error", error: "নেটওয়ার্ক এরর" });
        }
      } else {
        // Treat plain text line as a direct headline!
        const suggested = smartSuggestHeadline(line);
        const card = createProjectFromTemplate(template, id, kit, {
          name: line.slice(0, 40),
          headline: suggested.shortHeadline,
          highlightedWords: suggested.suggestedHighlights,
        });
        results.push({ id, input: line, status: "done", card });
      }
    }

    setItems(results);
    setRunning(false);
  };

  const downloadCard = async (card: PhotoCardState): Promise<boolean> => {
    const cur = getLicenseState();
    if (cur.plan === "free" && cur.downloadsUsed >= cur.freeLimit) {
      setLicense(cur);
      setLicenseOpen(true);
      return false;
    }
    const offscreen = document.createElement("canvas");
    await renderPhotoCardToCanvas(offscreen, card, template);
    const a = document.createElement("a");
    a.href = offscreen.toDataURL("image/png");
    a.download = `${card.name.replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g, "_").slice(0, 35) || "batch_card"}.png`;
    a.click();
    const updated = incrementDownloadCount();
    setLicense(updated);
    return true;
  };

  const downloadAll = async () => {
    for (const item of items) {
      if (item.card) {
        const ok = await downloadCard(item.card);
        if (!ok) break;
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  };

  const openInStudio = async (card: PhotoCardState) => {
    await saveProject(card);
    router.push(`/editor/${card.templateSlug}/${card.id}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4A261]/20 px-3 py-0.5 text-xs font-bold text-[#E76F51]">
              <Layers className="h-3.5 w-3.5" /> প্রোডাক্টিভিটি বুস্টার
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              ব্যাচ (Bulk) ফটো কার্ড জেনারেটর
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              প্রতি লাইনে একটি করে সর্বোচ্চ ১০টি নিউজ লিংক অথবা সরাসরি শিরোনাম লিখুন — এক ক্লিকে সব কার্ড রেডি হয়ে যাবে!
            </p>
          </div>
          <span className="rounded-xl border border-[#2A9D8F]/30 bg-[#2A9D8F]/10 px-3.5 py-1.5 text-xs font-bold text-[#2A9D8F]">
            {license.plan !== "free"
              ? "PRO · আনলিমিটেড ডাউনলোড"
              : `ফ্রি ট্রায়াল: ${Math.max(0, license.freeLimit - license.downloadsUsed)}/${license.freeLimit}টি ডাউনলোড বাকি`}
          </span>
        </div>

        <div className="rounded-2xl border border-[#264653]/12 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#13262f]">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-8">
              <label className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
                নিউজ লিংক বা শিরোনামের তালিকা (প্রতি লাইনে ১টি, সর্বোচ্চ ১০টি)
              </label>
              <textarea
                rows={5}
                value={rawLines}
                onChange={(e) => setRawLines(e.target.value)}
                placeholder={"https://example.com/news-1\nদেশে নতুন প্রযুক্তির বিকাশ ঘটছে দ্রুতগতিতে\nআগামীকাল থেকে নতুন সময়সূচিতে চলবে মেট্রোরেল"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0d1b21]"
              />
            </div>

            <div className="flex flex-col justify-between gap-3 md:col-span-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
                  টেমপ্লেট বেছে নিন
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold dark:border-white/15 dark:bg-[#0d1b21]"
                >
                  {TEMPLATES.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={running || !rawLines.trim()}
                onClick={handleGenerate}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] py-3 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
              >
                {running ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    তৈরি হচ্ছে...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#E9C46A]" />
                    সব কার্ড তৈরি করুন
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Generated Results */}
        {items.length > 0 && (
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#264653] dark:text-white">
                তৈরিকৃত কার্ড ({items.filter((i) => i.card).length})
              </h2>
              <button
                type="button"
                onClick={downloadAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E76F51] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
              >
                <Download className="h-4 w-4" />
                সবগুলো ডাউনলোড করুন (PNG)
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#264653]/12 bg-white shadow-xs dark:border-white/10 dark:bg-[#13262f]"
                >
                  {item.card ? (
                    <>
                      <div className="bg-[#12242c] p-2">
                        <TemplatePreviewCanvas template={template} overrides={item.card} className="rounded-lg" />
                      </div>
                      <div className="flex items-center justify-between gap-2 p-3">
                        <button
                          type="button"
                          onClick={() => openInStudio(item.card!)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#264653]/20 px-3 py-1.5 text-xs font-bold text-[#264653] dark:border-white/15 dark:text-slate-200"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          স্টুডিওতে এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadCard(item.card!)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2A9D8F] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <Download className="h-3.5 w-3.5" />
                          ডাউনলোড
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-5 text-xs text-[#E76F51]">
                      <p className="font-bold">লোড ব্যর্থ হয়েছে</p>
                      <p className="mt-1 truncate text-slate-500">{item.input}</p>
                      <p className="mt-1">{item.error}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
      <LicenseModal
        open={licenseOpen}
        onClose={() => setLicenseOpen(false)}
        onActivated={(lic) => setLicense(lic)}
      />
    </div>
  );
}
