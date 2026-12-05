"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Layers, Plus, Trash2 } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { generateId } from "@/lib/id";

interface SlideItem {
  id: string;
  badge: string;
  headline: string;
  body: string;
  bg: string;
  accent: string;
}

const DEFAULT_SLIDES: SlideItem[] = [
  {
    id: "s1",
    badge: "ক্যারোসেল কভার",
    headline: "বাংলাদেশের ডিজিটাল মিডিয়ায় ৫টি বড় পরিবর্তন (২০২৬)",
    body: "বিস্তারিত জানতে ডানদিকে সোয়াইপ করুন →",
    bg: "#264653",
    accent: "#E9C46A",
  },
  {
    id: "s2",
    badge: "পয়েন্ট ০১",
    headline: "ভিজ্যুয়াল ফটো কার্ডে ৩ গুণ বেশি রিচ",
    body: "সাধারণ টেক্সট পোস্টের তুলনায় নিউজ ফটো কার্ড ও ক্যারোসেল পোস্টে পাঠকের এনগেজমেন্ট অনেক বেশি।",
    bg: "#1b3a44",
    accent: "#2A9D8F",
  },
  {
    id: "s3",
    badge: "পয়েন্ট ০২",
    headline: "এক ক্লিকেই সব প্ল্যাটফর্মের সাইজ",
    body: "Facebook, Instagram, YouTube ও LinkedIn-এর জন্য আলাদা ডিজাইনার ছাড়াই তৈরি করুন।",
    bg: "#264653",
    accent: "#F4A261",
  },
];

function drawSlideToCanvas(
  canvas: HTMLCanvasElement,
  slide: SlideItem,
  idx: number,
  total: number,
  width: number,
  height: number,
  brandName: string
) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const scale = Math.min(width, height) / 1080;
  const pad = Math.round(76 * scale);

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, slide.bg);
  grad.addColorStop(1, "#0f1e24");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Accent top bar
  ctx.fillStyle = slide.accent;
  ctx.fillRect(0, 0, width, Math.round(14 * scale));

  // Slide number pill (top-right)
  const counter = `${idx + 1} / ${total}`;
  ctx.font = `800 ${Math.round(28 * scale)}px "Outfit", sans-serif`;
  const cw = ctx.measureText(counter).width + Math.round(38 * scale);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.roundRect(width - pad - cw, pad, cw, Math.round(52 * scale), Math.round(26 * scale));
  ctx.fill();
  ctx.fillStyle = "#E9C46A";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(counter, width - pad - cw / 2, pad + Math.round(26 * scale));

  // Badge (top-left)
  if (slide.badge.trim()) {
    ctx.font = `700 ${Math.round(28 * scale)}px "Hind Siliguri", sans-serif`;
    const bw = ctx.measureText(slide.badge).width + Math.round(42 * scale);
    ctx.fillStyle = slide.accent;
    ctx.beginPath();
    ctx.roundRect(pad, pad, bw, Math.round(52 * scale), Math.round(12 * scale));
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.textAlign = "left";
    ctx.fillText(slide.badge, pad + Math.round(21 * scale), pad + Math.round(27 * scale));
  }

  // Wrapped Headline
  const wrapText = (text: string, maxW: number, fontSize: number, weight: number) => {
    ctx.font = `${weight} ${fontSize}px "Hind Siliguri", sans-serif`;
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  };

  const hSize = Math.round(64 * scale);
  const hLines = wrapText(slide.headline, width - pad * 2, hSize, 800);
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  let y = Math.round(height * 0.28);
  for (const line of hLines) {
    ctx.fillText(line, pad, y);
    y += Math.round(hSize * 1.28);
  }

  // Body text
  const bSize = Math.round(36 * scale);
  const bLines = wrapText(slide.body, width - pad * 2, bSize, 500);
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  y += Math.round(24 * scale);
  for (const line of bLines) {
    ctx.fillText(line, pad, y);
    y += Math.round(bSize * 1.4);
  }

  // Footer Brand + Swipe indicator
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(pad, height - Math.round(120 * scale), width - pad * 2, 2);
  ctx.fillStyle = "#E9C46A";
  ctx.font = `700 ${Math.round(28 * scale)}px "Hind Siliguri", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText(brandName, pad, height - Math.round(68 * scale));

  ctx.textAlign = "right";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(
    idx < total - 1 ? "সোয়াইপ করুন →" : "ফলো ও শেয়ার করুন ★",
    width - pad,
    height - Math.round(68 * scale)
  );
}

function SlideCanvasPreview({
  slide,
  idx,
  total,
  width,
  height,
  brandName,
}: {
  slide: SlideItem;
  idx: number;
  total: number;
  width: number;
  height: number;
  brandName: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) {
      drawSlideToCanvas(ref.current, slide, idx, total, width, height, brandName);
    }
  }, [slide, idx, total, width, height, brandName]);

  return <canvas ref={ref} className="h-auto w-full rounded-xl shadow-md" />;
}

export default function CarouselMakerPage() {
  const [slides, setSlides] = useState<SlideItem[]>(DEFAULT_SLIDES);
  const [activeIdx, setActiveIdx] = useState(0);
  const [ratio, setRatio] = useState<"1:1" | "4:5">("4:5");
  const [brandName, setBrandName] = useState("Photo Card নিউজ");

  const width = 1080;
  const height = ratio === "4:5" ? 1350 : 1080;
  const current = slides[activeIdx] ?? slides[0];

  const updateCurrent = (patch: Partial<SlideItem>) => {
    setSlides((prev) => prev.map((s, i) => (i === activeIdx ? { ...s, ...patch } : s)));
  };

  const addSlide = () => {
    if (slides.length >= 6) return;
    const next: SlideItem = {
      id: generateId(),
      badge: `পয়েন্ট ০${slides.length}`,
      headline: "নতুন স্লাইডের শিরোনাম এখানে লিখুন",
      body: "সংক্ষিপ্ত ও আকর্ষণীয় বিবরণ এখানে যোগ করুন।",
      bg: "#264653",
      accent: "#2A9D8F",
    };
    setSlides((p) => [...p, next]);
    setActiveIdx(slides.length);
  };

  const downloadAllSlides = async () => {
    const offscreen = document.createElement("canvas");
    for (let i = 0; i < slides.length; i++) {
      drawSlideToCanvas(offscreen, slides[i], i, slides.length, width, height, brandName);
      const a = document.createElement("a");
      a.href = offscreen.toDataURL("image/png");
      a.download = `carousel_slide_${i + 1}.png`;
      a.click();
      await new Promise((r) => setTimeout(r, 250));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f8] dark:bg-[#0b1318]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2A9D8F]/15 px-3 py-0.5 text-xs font-bold text-[#2A9D8F]">
              <Layers className="h-3.5 w-3.5" /> ইনস্টাগ্রাম ও ফেসবুক স্লাইডার
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              মাল্টি-স্লাইড ক্যারোসেল মেকার
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              একসাথে ৬টি পর্যন্ত সোয়াইপ স্লাইড বানিয়ে ১ ক্লিকে সবগুলো HD PNG ডাউনলোড করুন
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 dark:border-white/15 dark:bg-[#111c22]">
              {(["4:5", "1:1"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    ratio === r ? "bg-[#264653] text-[#E9C46A]" : "text-slate-500"
                  }`}
                >
                  {r === "4:5" ? "৪:৫ (1080×1350)" : "১:১ (1080×1080)"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={downloadAllSlides}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-4 py-2 text-xs font-extrabold text-white shadow-sm"
            >
              <Download className="h-4 w-4" />
              সব স্লাইড ডাউনলোড ({slides.length})
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Slide Editor Controls */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-white/10 dark:bg-[#111c22]">
            <div className="flex flex-wrap items-center gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    i === activeIdx
                      ? "bg-[#264653] text-[#E9C46A]"
                      : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  স্লাইড {i + 1}
                </button>
              ))}
              {slides.length < 6 && (
                <button
                  type="button"
                  onClick={addSlide}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2A9D8F]/15 px-2.5 py-1.5 text-xs font-bold text-[#2A9D8F]"
                >
                  <Plus className="h-3.5 w-3.5" /> যোগ
                </button>
              )}
            </div>

            <label className="block text-xs font-bold">
              ব্র্যান্ড / পেজের নাম (সব স্লাইডে)
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
              />
            </label>

            <label className="block text-xs font-bold">
              স্লাইড ব্যাজ
              <input
                type="text"
                value={current.badge}
                onChange={(e) => updateCurrent({ badge: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0b1318]"
              />
            </label>

            <label className="block text-xs font-bold">
              শিরোনাম
              <textarea
                rows={2}
                value={current.headline}
                onChange={(e) => updateCurrent({ headline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-white/15 dark:bg-[#0b1318]"
              />
            </label>

            <label className="block text-xs font-bold">
              বিবরণ
              <textarea
                rows={3}
                value={current.body}
                onChange={(e) => updateCurrent({ body: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-white/15 dark:bg-[#0b1318]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold dark:bg-white/5">
                <span>ব্যাকগ্রাউন্ড</span>
                <input
                  type="color"
                  value={current.bg}
                  onChange={(e) => updateCurrent({ bg: e.target.value })}
                  className="h-6 w-8 cursor-pointer rounded"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold dark:bg-white/5">
                <span>অ্যাকসেন্ট</span>
                <input
                  type="color"
                  value={current.accent}
                  onChange={(e) => updateCurrent({ accent: e.target.value })}
                  className="h-6 w-8 cursor-pointer rounded"
                />
              </label>
            </div>

            {slides.length > 2 && (
              <button
                type="button"
                onClick={() => {
                  setSlides((p) => p.filter((_, i) => i !== activeIdx));
                  setActiveIdx(Math.max(0, activeIdx - 1));
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#E76F51] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> এই স্লাইডটি মুছুন
              </button>
            )}
          </div>

          {/* All Slides Live Preview Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {slides.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => setActiveIdx(idx)}
                className={`cursor-pointer rounded-2xl border p-2 transition ${
                  idx === activeIdx
                    ? "border-[#2A9D8F] bg-[#2A9D8F]/10 ring-2 ring-[#2A9D8F]/40"
                    : "border-slate-200 bg-white dark:border-white/10 dark:bg-[#111c22]"
                }`}
              >
                <SlideCanvasPreview
                  slide={s}
                  idx={idx}
                  total={slides.length}
                  width={width}
                  height={height}
                  brandName={brandName}
                />
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
