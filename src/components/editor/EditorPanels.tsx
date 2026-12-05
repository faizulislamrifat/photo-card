"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Check,
  Copy,
  Crop,
  Download,
  Eraser,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Upload,
  Wand2,
} from "lucide-react";
import { BUILTIN_FONTS, registerCustomFont } from "@/lib/fonts";
import {
  addCustomFont,
  deletePersonalTemplate,
  listPersonalTemplates,
  savePersonalTemplate,
  type SavedPersonalTemplate,
} from "@/lib/db";
import { EDITOR_STICKERS, generateSocialCaption } from "@/lib/stickers";
import {
  getBanglaCalendarDate,
  getGregorianBanglaDate,
  getHijriBanglaDate,
} from "@/lib/bengaliDate";
import { createDefaultLayers, getTodayBanglaDate, smartSuggestHeadline } from "@/lib/projectFactory";
import { removeImageBackground } from "@/lib/bgRemover";
import { TemplatePreviewCanvas } from "@/components/TemplatePreviewCanvas";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/templates";
import { generateId } from "@/lib/id";
import type {
  AlignH,
  AlignV,
  CustomFontRecord,
  ExportFormat,
  LayerState,
  LicenseState,
  LineMode,
  LogoBadge,
  LogoShape,
  PhotoCardState,
  PortraitEffect,
  QuoteIconStyle,
  TemplateCategory,
  TemplateDefinition,
} from "@/types/photocard";

export type EditorTab =
  | "text"
  | "layers"
  | "style"
  | "image"
  | "logo"
  | "template"
  | "export";

interface Props {
  activeTab: EditorTab;
  state: PhotoCardState;
  template: TemplateDefinition;
  customFonts: CustomFontRecord[];
  onFontsChanged: (fonts: CustomFontRecord[]) => void;
  updateState: (updater: (prev: PhotoCardState) => PhotoCardState) => void;
  onSwitchTemplate: (tpl: TemplateDefinition) => void;
  onOpenCropper: (src: string, target: "main" | "second" | "logo", aspect: number) => void;
  exportFormat: ExportFormat;
  setExportFormat: (fmt: ExportFormat) => void;
  exportQuality: number;
  setExportQuality: (q: number) => void;
  onDownload: () => void;
  license: LicenseState;
  onOpenLicense: () => void;
  onEnablePencil: () => void;
}

const PRESET_TEXT_COLORS = [
  "#FFFFFF",
  "#E9C46A",
  "#F4A261",
  "#E76F51",
  "#2A9D8F",
  "#264653",
  "#111827",
  "#F8FAFC",
];

const PRESET_HIGHLIGHT_COLORS = [
  "#E9C46A",
  "#F4A261",
  "#E76F51",
  "#2A9D8F",
  "#38BDF8",
  "#FDE047",
  "#FB7185",
  "#FFFFFF",
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function EditorPanels({
  activeTab,
  state,
  template,
  customFonts,
  onFontsChanged,
  updateState,
  onSwitchTemplate,
  onOpenCropper,
  exportFormat,
  setExportFormat,
  exportQuality,
  setExportQuality,
  onDownload,
  license,
  onOpenLicense,
  onEnablePencil,
}: Props) {
  const [tplSearch, setTplSearch] = useState("");
  const [tplCategory, setTplCategory] = useState<"সব" | TemplateCategory>("সব");
  const [tplLimit, setTplLimit] = useState(20);
  const [selectedLayerId, setSelectedLayerId] = useState<string>("headline");
  const [aiLoading, setAiLoading] = useState(false);
  const [bgLoading, setBgLoading] = useState(false);
  const [myTemplates, setMyTemplates] = useState<SavedPersonalTemplate[]>([]);
  const [myTplName, setMyTplName] = useState("");
  const [captionCopied, setCaptionCopied] = useState(false);
  const [captionStyle, setCaptionStyle] = useState<"breaking" | "poll" | "short">("breaking");
  const [autoCopyCaption, setAutoCopyCaption] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("pc_auto_copy_caption") !== "0";
  });
  const [listeningVoice, setListeningVoice] = useState(false);

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      alert("ভয়েস টাইপের জন্য Chrome বা Edge ব্রাউজার ব্যবহার করুন।");
      return;
    }
    const rec = new SR();
    rec.lang = "bn-BD";
    rec.interimResults = false;
    setListeningVoice(true);
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        updateState((p) => ({ ...p, headline: spoken }));
      }
    };
    rec.onerror = () => setListeningVoice(false);
    rec.onend = () => setListeningVoice(false);
    rec.start();
  };

  const buildStyledCaption = () => {
    const base = generateSocialCaption({
      headline: state.headline,
      subheading: state.subheading,
      category: template.category,
      websiteUrl: state.websiteUrl,
      sourceUrl: state.sourceUrl,
    });
    if (captionStyle === "poll") {
      return `🤔 আপনার মতামত কী?\n\n${state.headline}\n\n👇 কমেন্টে আপনার মতামত জানান ও বন্ধুদের সাথে শেয়ার করুন!\n🌐 ${state.websiteUrl || "www.photocardnews.com"}\n\n#মতামত #বাংলাদেশ #${template.category.replace(/\s+/g, "")} #PhotoCard`;
    }
    if (captionStyle === "short") {
      return `⚡ ${state.headline}\n\n🔗 বিস্তারিত কমেন্টে | #${template.category.replace(/\s+/g, "")} #BanglaNews`;
    }
    return base;
  };

  useEffect(() => {
    listPersonalTemplates().then(setMyTemplates).catch(() => {});
  }, []);

  const fontInputRef = useRef<HTMLInputElement | null>(null);
  const mainImgInputRef = useRef<HTMLInputElement | null>(null);
  const secondImgInputRef = useRef<HTMLInputElement | null>(null);
  const questionerImgInputRef = useRef<HTMLInputElement | null>(null);
  const framePngInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const extraImgInputRef = useRef<HTMLInputElement | null>(null);

  const words = useMemo(
    () => state.headline.trim().split(/\s+/).filter(Boolean),
    [state.headline]
  );

  const filteredTemplates = useMemo(() => {
    return TEMPLATES.filter((t) => {
      const matchCat = tplCategory === "সব" || t.category === tplCategory;
      const q = tplSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    }).sort((a, b) => b.popularScore - a.popularScore);
  }, [tplCategory, tplSearch]);

  const handleFontUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: CustomFontRecord[] = [];
    for (const file of Array.from(files)) {
      const dataUrl = await readFileAsDataUrl(file);
      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9\u0980-\u09FF _-]/g, "");
      const fontName = cleanName || `CustomFont_${Date.now()}`;
      await registerCustomFont(fontName, dataUrl);
      const rec = await addCustomFont(fontName, dataUrl);
      added.push(rec);
    }
    if (added.length > 0) {
      onFontsChanged([...added, ...customFonts]);
      updateState((prev) => ({ ...prev, fontFamily: added[0].name }));
    }
  };

  const handleExtraImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newLayers: LayerState[] = [];
    for (const file of Array.from(files)) {
      const dataUrl = await readFileAsDataUrl(file);
      newLayers.push({
        id: `img-${generateId().slice(0, 8)}`,
        name: file.name.slice(0, 18),
        type: "extra-image",
        visible: true,
        locked: false,
        opacity: 100,
        imageDataUrl: dataUrl,
        width: Math.round(template.width * 0.28),
        x: Math.round(template.width * 0.36),
        y: Math.round(template.height * 0.32),
      });
    }
    updateState((prev) => ({ ...prev, layers: [...prev.layers, ...newLayers] }));
  };

  const addFreeTextLayer = () => {
    const id = `txt-${generateId().slice(0, 8)}`;
    const newLayer: LayerState = {
      id,
      name: "ফ্রি টেক্সট",
      type: "free-text",
      visible: true,
      locked: false,
      opacity: 100,
      text: "নতুন টেক্সট",
      fontSize: 42,
      color: "#FFFFFF",
      bgStyle: "dark",
      x: Math.round(template.width * 0.3),
      y: Math.round(template.height * 0.2),
    };
    updateState((prev) => ({ ...prev, layers: [...prev.layers, newLayer] }));
    setSelectedLayerId(id);
  };

  const moveLayer = (index: number, dir: -1 | 1) => {
    updateState((prev) => {
      const arr = [...prev.layers];
      const target = index + dir;
      if (target < 0 || target >= arr.length) return prev;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return { ...prev, layers: arr };
    });
  };

  const updateLayer = (id: string, patch: Partial<LayerState>) => {
    updateState((prev) => ({
      ...prev,
      layers: prev.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const removeLayer = (id: string) => {
    updateState((prev) => ({
      ...prev,
      layers: prev.layers.filter((l) => l.id !== id),
    }));
  };

  // ==================== 1. TEXT PANEL ====================
  if (activeTab === "text") {
    return (
      <div className="space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
              মূল শিরোনাম / উক্তি
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold transition ${
                  listeningVoice
                    ? "animate-pulse bg-[#E76F51] text-white"
                    : "bg-[#264653]/10 text-[#264653] hover:bg-[#264653]/20 dark:bg-white/10 dark:text-slate-200"
                }`}
                title="মাইকে বাংলায় বলুন — অটোমেটিক শিরোনাম টাইপ হবে"
              >
                {listeningVoice ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                {listeningVoice ? "শুনছি..." : "ভয়েস"}
              </button>
              <button
              type="button"
              disabled={aiLoading}
              onClick={async () => {
                setAiLoading(true);
                try {
                  const res = await fetch("/api/ai-headline", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ headline: state.headline }),
                  });
                  const data = await res.json();
                  if (res.ok && data.headline) {
                    updateState((p) => ({
                      ...p,
                      headline: data.headline,
                      highlightedWords: data.highlightedWords ?? [0, 1],
                    }));
                  } else {
                    const { shortHeadline, suggestedHighlights } = smartSuggestHeadline(state.headline);
                    updateState((p) => ({
                      ...p,
                      headline: shortHeadline,
                      highlightedWords: suggestedHighlights,
                    }));
                  }
                } finally {
                  setAiLoading(false);
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#2A9D8F]/15 px-2 py-0.5 text-[11px] font-bold text-[#2A9D8F] hover:bg-[#2A9D8F]/25 disabled:opacity-60"
              title="AI হেডলাইন শর্টনার ও হাইলাইট সাজেশন"
            >
              {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
              AI হেডলাইন
            </button>
            </div>
          </div>
          <textarea
            rows={3}
            value={state.headline}
            onChange={(e) => updateState((p) => ({ ...p, headline: e.target.value }))}
            className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 p-2.5 text-sm text-[#162a33] outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0d1b21] dark:text-white"
            placeholder="এখানে শিরোনাম লিখুন..."
          />
        </div>

        {/* Word-by-word highlighting */}
        <div className="rounded-xl border border-[#264653]/12 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-[#264653] dark:text-slate-200">
              শব্দ হাইলাইট (ক্লিক করুন)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  updateState((p) => ({
                    ...p,
                    highlightedWords: words.map((_, i) => i),
                  }))
                }
                className="rounded-md bg-[#264653]/10 px-2 py-0.5 text-[10px] font-bold text-[#264653] dark:bg-white/10 dark:text-slate-200"
              >
                সব শব্দ
              </button>
              <button
                type="button"
                onClick={() => updateState((p) => ({ ...p, highlightedWords: [] }))}
                className="rounded-md bg-[#E76F51]/15 px-2 py-0.5 text-[10px] font-bold text-[#E76F51]"
              >
                সব মুছুন
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {words.map((word, idx) => {
              const active = state.highlightedWords.includes(idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() =>
                    updateState((p) => ({
                      ...p,
                      highlightedWords: active
                        ? p.highlightedWords.filter((i) => i !== idx)
                        : [...p.highlightedWords, idx],
                    }))
                  }
                  className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-[#E9C46A] text-[#162a33] shadow-xs"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-[#2A9D8F] dark:bg-[#102027] dark:text-slate-200 dark:ring-white/10"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>

        {/* Q&A fields for Q&A templates */}
        {template.supportsQuestionerPhoto && (
          <div className="space-y-2.5 rounded-xl border border-[#2A9D8F]/25 bg-[#2A9D8F]/5 p-3">
            <p className="text-xs font-bold text-[#2A9D8F]">উপরের প্রশ্ন ও প্রশ্নকারীর তথ্য</p>
            <input
              type="text"
              value={state.questionText}
              onChange={(e) => updateState((p) => ({ ...p, questionText: e.target.value }))}
              placeholder="প্রশ্ন লিখুন..."
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={state.questionerName}
                onChange={(e) => updateState((p) => ({ ...p, questionerName: e.target.value }))}
                placeholder="প্রশ্নকারীর নাম"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
              />
              <input
                type="text"
                value={state.questionDate}
                onChange={(e) => updateState((p) => ({ ...p, questionDate: e.target.value }))}
                placeholder="তারিখ / সৌজন্যে"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
              />
            </div>
          </div>
        )}

        {/* Quote Speaker fields */}
        {template.isQuote && (
          <div className="space-y-2 rounded-xl border border-[#E9C46A]/35 bg-[#E9C46A]/8 p-3">
            <p className="text-xs font-bold text-[#264653] dark:text-[#E9C46A]">বক্তা ও সোর্স তথ্য</p>
            <input
              type="text"
              value={state.speakerName}
              onChange={(e) => updateState((p) => ({ ...p, speakerName: e.target.value }))}
              placeholder="বক্তার নাম"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
            <input
              type="text"
              value={state.speakerDesignation}
              onChange={(e) => updateState((p) => ({ ...p, speakerDesignation: e.target.value }))}
              placeholder="পরিচয় / পদবি"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
            <input
              type="text"
              value={state.quoteSource}
              onChange={(e) => updateState((p) => ({ ...p, quoteSource: e.target.value }))}
              placeholder="সোর্স / বই / #ট্যাগ"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </div>
        )}

        {/* Subheading + Free Text actions */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#264653] dark:text-slate-200">সাব-হেডিং (ঐচ্ছিক)</label>
          <input
            type="text"
            value={state.subheading}
            onChange={(e) => updateState((p) => ({ ...p, subheading: e.target.value }))}
            placeholder="ছোট উপ-শিরোনাম লিখুন..."
            className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onEnablePencil}
              className="flex items-center justify-center gap-1 rounded-xl border border-[#2A9D8F]/35 bg-[#2A9D8F]/10 px-2.5 py-2 text-xs font-bold text-[#2A9D8F] hover:bg-[#2A9D8F]/20"
            >
              <Type className="h-3.5 w-3.5" />
              পেন্সিল দিয়ে বসান
            </button>
            <button
              type="button"
              onClick={addFreeTextLayer}
              className="flex items-center justify-center gap-1 rounded-xl border border-[#264653]/20 bg-slate-50 px-2.5 py-2 text-xs font-bold text-[#264653] hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              সরাসরি যোগ
            </button>
          </div>
        </div>

        {/* Badge, Footer CTA, Website */}
        <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-white/10">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold text-[#264653] dark:text-slate-200">
                ক্যাটাগরি ব্যাজ / তারিখ
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, badgeText: getBanglaCalendarDate() }))}
                  className="rounded bg-[#2A9D8F]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#2A9D8F] hover:bg-[#2A9D8F]/25"
                >
                  বাংলা সন
                </button>
                <button
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, badgeText: getGregorianBanglaDate() }))}
                  className="rounded bg-[#264653]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#264653] dark:bg-white/10 dark:text-slate-200"
                >
                  ইংরেজি
                </button>
                <button
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, badgeText: getHijriBanglaDate() }))}
                  className="rounded bg-[#E9C46A]/25 px-1.5 py-0.5 text-[10px] font-bold text-[#9A6B16] dark:text-[#E9C46A]"
                >
                  হিজরি
                </button>
                <button
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, badgeText: "" }))}
                  className="text-[10px] font-semibold text-[#E76F51] hover:underline"
                >
                  মুছুন
                </button>
              </div>
            </div>
            <input
              type="text"
              value={state.badgeText}
              onChange={(e) => updateState((p) => ({ ...p, badgeText: e.target.value }))}
              className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#264653] dark:text-slate-200">
              ফুটার টেক্সট (CTA)
            </label>
            <input
              type="text"
              value={state.footerCta}
              onChange={(e) => updateState((p) => ({ ...p, footerCta: e.target.value }))}
              className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#264653] dark:text-slate-200">
              ওয়েবসাইট / চ্যানেল লিংক
            </label>
            <input
              type="text"
              value={state.websiteUrl}
              onChange={(e) => updateState((p) => ({ ...p, websiteUrl: e.target.value }))}
              className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              updateState((p) => ({
                ...p,
                headline: template.defaultHeadline,
                badgeText: template.defaultBadge,
                footerCta: template.defaultFooterCta,
                websiteUrl: template.defaultWebsite,
                highlightedWords: [0, 1],
              }))
            }
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ডিফল্ট লেখায় ফিরুন
          </button>
        </div>
      </div>
    );
  }

  // ==================== 2. LAYERS PANEL ====================
  if (activeTab === "layers") {
    const selectedLayer = state.layers.find((l) => l.id === selectedLayerId);
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => extraImgInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#2A9D8F] px-2.5 py-2 text-xs font-bold text-white hover:bg-[#238579]"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            + ছবি লেয়ার
          </button>
          <button
            type="button"
            onClick={addFreeTextLayer}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#264653] px-2.5 py-2 text-xs font-bold text-[#E9C46A] hover:opacity-95"
          >
            <Type className="h-3.5 w-3.5" />
            + ফ্রি টেক্সট
          </button>
          <input
            ref={extraImgInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleExtraImageUpload(e.target.files)}
          />
        </div>

        {/* Ready-made Stickers & Breaking Badges */}
        <div className="rounded-xl border border-[#2A9D8F]/20 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
          <p className="mb-2 text-[11px] font-extrabold text-[#264653] dark:text-[#E9C46A]">
            স্টিকার, তীর ও ব্রেকিং ব্যাজ (১ ক্লিকে যুক্ত করুন)
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {EDITOR_STICKERS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  const newLayer: LayerState = {
                    id: `stk-${generateId().slice(0, 8)}`,
                    name: st.label,
                    type: "extra-image",
                    visible: true,
                    locked: false,
                    opacity: 100,
                    imageDataUrl: st.svgDataUrl,
                    width: Math.round(template.width * 0.24),
                    x: Math.round(template.width * 0.38),
                    y: Math.round(template.height * 0.14),
                  };
                  updateState((p) => ({ ...p, layers: [...p.layers, newLayer] }));
                  setSelectedLayerId(newLayer.id);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-left text-[11px] font-bold text-[#264653] transition hover:border-[#2A9D8F] hover:bg-[#2A9D8F]/10 dark:border-white/10 dark:bg-[#0d1b21] dark:text-slate-200"
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            মোট লেয়ার ({state.layers.length})
          </span>
          <button
            type="button"
            onClick={() => updateState((p) => ({ ...p, layers: createDefaultLayers(template) }))}
            className="text-[11px] font-semibold text-[#2A9D8F] hover:underline"
          >
            ডিফল্ট ক্রম
          </button>
        </div>

        <div className="space-y-1.5">
          {[...state.layers].reverse().map((layer) => {
            const realIdx = state.layers.findIndex((l) => l.id === layer.id);
            const active = layer.id === selectedLayerId;
            return (
              <div
                key={layer.id}
                onClick={() => setSelectedLayerId(layer.id)}
                className={`cursor-pointer rounded-xl border p-2.5 transition ${
                  active
                    ? "border-[#2A9D8F] bg-[#2A9D8F]/10"
                    : "border-slate-200 bg-white dark:border-white/10 dark:bg-[#0d1b21]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-[#264653] dark:text-white">
                    {layer.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLayer(realIdx, 1);
                      }}
                      className="rounded p-1 hover:bg-slate-200/70 dark:hover:bg-white/10"
                      title="উপরে"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLayer(realIdx, -1);
                      }}
                      className="rounded p-1 hover:bg-slate-200/70 dark:hover:bg-white/10"
                      title="নিচে"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateLayer(layer.id, { visible: !layer.visible });
                      }}
                      className="rounded p-1 hover:bg-slate-200/70 dark:hover:bg-white/10"
                      title="দেখান/লুকান"
                    >
                      {layer.visible ? <Eye className="h-3.5 w-3.5 text-[#2A9D8F]" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateLayer(layer.id, { locked: !layer.locked });
                      }}
                      className="rounded p-1 hover:bg-slate-200/70 dark:hover:bg-white/10"
                      title="লক"
                    >
                      {layer.locked ? <Lock className="h-3 w-3 text-[#E76F51]" /> : <Unlock className="h-3 w-3 text-slate-400" />}
                    </button>
                    {layer.type !== "base" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeLayer(layer.id);
                        }}
                        className="rounded p-1 text-[#E76F51] hover:bg-[#E76F51]/15"
                        title="মুছুন"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected layer properties */}
        {selectedLayer && (
          <div className="space-y-3 rounded-xl border border-[#264653]/15 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
            <p className="text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
              সিলেক্টেড: {selectedLayer.name}
            </p>
            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span>অপাসিটি</span>
                <span className="font-bold">{selectedLayer.opacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={selectedLayer.opacity}
                onChange={(e) => updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })}
                className="h-1.5 w-full accent-[#2A9D8F]"
              />
            </div>

            {selectedLayer.type === "free-text" && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={selectedLayer.text ?? ""}
                  onChange={(e) => updateLayer(selectedLayer.id, { text: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[11px]">
                    সাইজ ({selectedLayer.fontSize ?? 42}px)
                    <input
                      type="range"
                      min={18}
                      max={110}
                      value={selectedLayer.fontSize ?? 42}
                      onChange={(e) => updateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })}
                      className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
                    />
                  </label>
                  <label className="text-[11px]">
                    টেক্সট রঙ
                    <input
                      type="color"
                      value={selectedLayer.color ?? "#FFFFFF"}
                      onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                      className="mt-1 block h-7 w-full cursor-pointer rounded"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(["none", "dark", "gold", "teal", "coral"] as const).map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => updateLayer(selectedLayer.id, { bgStyle: bg })}
                      className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                        selectedLayer.bgStyle === bg
                          ? "bg-[#264653] text-[#E9C46A]"
                          : "bg-white text-slate-600 dark:bg-[#0d1b21] dark:text-slate-300"
                      }`}
                    >
                      {bg === "none" ? "খালি" : bg === "dark" ? "ডার্ক" : bg === "gold" ? "গোল্ড" : bg === "teal" ? "টিল" : "কোরাল"}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[11px]">
                    X পজিশন
                    <input
                      type="range"
                      min={0}
                      max={template.width}
                      value={selectedLayer.x ?? 100}
                      onChange={(e) => updateLayer(selectedLayer.id, { x: Number(e.target.value) })}
                      className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
                    />
                  </label>
                  <label className="text-[11px]">
                    Y পজিশন
                    <input
                      type="range"
                      min={0}
                      max={template.height}
                      value={selectedLayer.y ?? 100}
                      onChange={(e) => updateLayer(selectedLayer.id, { y: Number(e.target.value) })}
                      className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
                    />
                  </label>
                </div>
              </div>
            )}

            {selectedLayer.type === "extra-image" && (
              <div className="grid grid-cols-2 gap-2">
                <label className="col-span-2 text-[11px]">
                  প্রস্থ ({selectedLayer.width ?? 300}px)
                  <input
                    type="range"
                    min={80}
                    max={template.width}
                    value={selectedLayer.width ?? 300}
                    onChange={(e) => updateLayer(selectedLayer.id, { width: Number(e.target.value) })}
                    className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
                  />
                </label>
                <label className="text-[11px]">
                  X পজিশন
                  <input
                    type="range"
                    min={0}
                    max={template.width}
                    value={selectedLayer.x ?? 100}
                    onChange={(e) => updateLayer(selectedLayer.id, { x: Number(e.target.value) })}
                    className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
                  />
                </label>
                <label className="text-[11px]">
                  Y পজিশন
                  <input
                    type="range"
                    min={0}
                    max={template.height}
                    value={selectedLayer.y ?? 100}
                    onChange={(e) => updateLayer(selectedLayer.id, { y: Number(e.target.value) })}
                    className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==================== 3. STYLE PANEL ====================
  if (activeTab === "style") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#264653] dark:text-[#E9C46A]">টাইপোগ্রাফি ও রঙ</span>
          <button
            type="button"
            onClick={() =>
              updateState((p) => ({
                ...p,
                fontFamily: "hind-bold",
                lineMode: "auto",
                fontSizePct: 100,
                lineSpacingPct: 128,
                headlineX: 0,
                headlineY: 0,
                colors: { ...template.colors },
                textShadow: true,
              }))
            }
            className="text-[11px] font-semibold text-[#E76F51] hover:underline"
          >
            সব রিসেট
          </button>
        </div>

        {/* Line mode */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">লাইন মোড</label>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: "auto", label: "অটো" },
              { id: "one", label: "এক লাইন" },
              { id: "two", label: "দুই লাইন" },
            ] as { id: LineMode; label: string }[]).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => updateState((p) => ({ ...p, lineMode: m.id }))}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  state.lineMode === m.id
                    ? "bg-[#264653] text-[#E9C46A]"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font selector + custom font upload */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-semibold text-slate-500">ফন্ট ({BUILTIN_FONTS.length + customFonts.length})</label>
            <button
              type="button"
              onClick={() => fontInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md bg-[#2A9D8F]/15 px-2 py-0.5 text-[11px] font-bold text-[#2A9D8F] hover:bg-[#2A9D8F]/25"
            >
              <Upload className="h-3 w-3" />
              + নতুন ফন্ট
            </button>
            <input
              ref={fontInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleFontUpload(e.target.files)}
            />
          </div>
          <select
            value={state.fontFamily}
            onChange={(e) => updateState((p) => ({ ...p, fontFamily: e.target.value }))}
            className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#0d1b21]"
          >
            {customFonts.length > 0 && (
              <optgroup label="আপনার আপলোড করা ফন্ট">
                {customFonts.map((f) => (
                  <option key={f.id} value={f.name}>
                    ★ {f.name}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="বাংলা ফন্ট">
              {BUILTIN_FONTS.filter((f) => f.group === "বাংলা").map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="ইংরেজি ফন্ট">
              {BUILTIN_FONTS.filter((f) => f.group === "ইংরেজি").map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Size & Line Spacing */}
        <div className="space-y-2.5">
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span>ফন্ট সাইজ</span>
              <span className="font-bold">{state.fontSizePct}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={160}
              value={state.fontSizePct}
              onChange={(e) => updateState((p) => ({ ...p, fontSizePct: Number(e.target.value) }))}
              className="h-1.5 w-full accent-[#2A9D8F]"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span>লাইন স্পেসিং</span>
              <span className="font-bold">{state.lineSpacingPct}%</span>
            </div>
            <input
              type="range"
              min={95}
              max={175}
              value={state.lineSpacingPct}
              onChange={(e) => updateState((p) => ({ ...p, lineSpacingPct: Number(e.target.value) }))}
              className="h-1.5 w-full accent-[#2A9D8F]"
            />
          </div>
        </div>

        {/* 9-point alignment grid + X/Y */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">অ্যালাইনমেন্ট ও পজিশন</label>
          <div className="grid grid-cols-3 gap-1">
            {(["top", "middle", "bottom"] as AlignV[]).map((v) =>
              (["left", "center", "right"] as AlignH[]).map((h) => {
                const active = state.alignV === v && state.alignH === h;
                return (
                  <button
                    key={`${v}-${h}`}
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, alignV: v, alignH: h }))}
                    className={`h-7 rounded-md text-[10px] font-bold transition ${
                      active
                        ? "bg-[#2A9D8F] text-white"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {h === "left" ? "বাম" : h === "center" ? "মাঝ" : "ডান"}
                  </button>
                );
              })
            )}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="text-[11px]">
              X ({state.headlineX})
              <input
                type="range"
                min={-150}
                max={150}
                value={state.headlineX}
                onChange={(e) => updateState((p) => ({ ...p, headlineX: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
            <label className="text-[11px]">
              Y ({state.headlineY})
              <input
                type="range"
                min={-150}
                max={150}
                value={state.headlineY}
                onChange={(e) => updateState((p) => ({ ...p, headlineY: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
          </div>
        </div>

        {/* Text Shadow + Decorations */}
        <div className="flex flex-wrap gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold dark:bg-white/10">
            <input
              type="checkbox"
              checked={state.textShadow}
              onChange={(e) => updateState((p) => ({ ...p, textShadow: e.target.checked }))}
              className="accent-[#2A9D8F]"
            />
            টেক্সট শ্যাডো
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold dark:bg-white/10">
            <input
              type="checkbox"
              checked={state.showDecorations}
              onChange={(e) => updateState((p) => ({ ...p, showDecorations: e.target.checked }))}
              className="accent-[#2A9D8F]"
            />
            ডেকোরেশন
          </label>
        </div>

        {/* Text & Highlight Colors */}
        <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-white/10">
          <div>
            <span className="mb-1.5 block text-[11px] font-bold">টেক্সট রঙ</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_TEXT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, colors: { ...p.colors, textColor: c } }))}
                  style={{ backgroundColor: c }}
                  className={`h-6 w-6 rounded-full border-2 ${
                    state.colors.textColor === c ? "border-[#2A9D8F] scale-110" : "border-slate-300"
                  }`}
                />
              ))}
              <input
                type="color"
                value={state.colors.textColor}
                onChange={(e) => updateState((p) => ({ ...p, colors: { ...p.colors, textColor: e.target.value } }))}
                className="h-6 w-8 cursor-pointer rounded"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-bold">হাইলাইট রঙ</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, colors: { ...p.colors, highlightColor: c } }))}
                  style={{ backgroundColor: c }}
                  className={`h-6 w-6 rounded-full border-2 ${
                    state.colors.highlightColor === c ? "border-[#264653] scale-110" : "border-slate-300"
                  }`}
                />
              ))}
              <input
                type="color"
                value={state.colors.highlightColor}
                onChange={(e) =>
                  updateState((p) => ({ ...p, colors: { ...p.colors, highlightColor: e.target.value } }))
                }
                className="h-6 w-8 cursor-pointer rounded"
              />
            </div>
          </div>
        </div>

        {/* Quote Icon Style */}
        {template.isQuote && (
          <div className="border-t border-slate-200 pt-3 dark:border-white/10">
            <span className="mb-1.5 block text-[11px] font-bold">কোটেশন আইকন স্টাইল</span>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: "classic", label: "ক্লাসিক “”" },
                { id: "bold", label: "বোল্ড ব্লক" },
                { id: "slash", label: "স্ল্যাশ //" },
                { id: "circle", label: "সার্কেল" },
                { id: "none", label: "বন্ধ" },
              ] as { id: QuoteIconStyle; label: string }[]).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, quoteIconStyle: q.id }))}
                  className={`rounded-lg py-1 text-[11px] font-bold ${
                    state.quoteIconStyle === q.id
                      ? "bg-[#264653] text-[#E9C46A]"
                      : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Full Template Color Customizer */}
        <div className="border-t border-slate-200 pt-3 dark:border-white/10">
          <span className="mb-2 block text-[11px] font-bold">টেমপ্লেট কালার কাস্টমাইজার</span>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {([
              ["primaryBg", "মূল ব্যাকগ্রাউন্ড"],
              ["secondaryBg", "সেকেন্ডারি BG"],
              ["cardBg", "কার্ড / বক্স"],
              ["accent", "অ্যাকসেন্ট / রিবন"],
              ["badgeBg", "ব্যাজ BG"],
              ["badgeText", "ব্যাজ টেক্সট"],
              ["footerBg", "ফুটার BG"],
              ["quoteIcon", "কোট আইকন"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1 dark:bg-white/5">
                <span className="truncate">{label}</span>
                <input
                  type="color"
                  value={state.colors[key]}
                  onChange={(e) =>
                    updateState((p) => ({
                      ...p,
                      colors: { ...p.colors, [key]: e.target.value },
                    }))
                  }
                  className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 4. IMAGE PANEL ====================
  if (activeTab === "image") {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#264653] dark:text-[#E9C46A]">মূল ছবি</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => mainImgInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#2A9D8F] py-2 text-xs font-bold text-white hover:bg-[#238579]"
            >
              <Upload className="h-3.5 w-3.5" />
              নিজের ছবি দিন
            </button>
            <button
              type="button"
              disabled={!state.mainImage}
              onClick={() =>
                state.mainImage &&
                onOpenCropper(state.mainImage, "main", template.width / template.height)
              }
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#264653] py-2 text-xs font-bold text-[#E9C46A] disabled:opacity-40"
            >
              <Crop className="h-3.5 w-3.5" />
              ক্রপ করুন
            </button>
          </div>
          <input
            ref={mainImgInputRef}
            type="file"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const url = await readFileAsDataUrl(f);
              updateState((p) => ({ ...p, mainImage: url, mainImageZoom: 100, mainImageX: 0, mainImageY: 0 }));
            }}
          />
          {state.mainImage && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={bgLoading}
                onClick={async () => {
                  setBgLoading(true);
                  try {
                    const cleaned = await removeImageBackground(state.mainImage);
                    updateState((p) => ({ ...p, mainImage: cleaned }));
                  } finally {
                    setBgLoading(false);
                  }
                }}
                className="flex items-center justify-center gap-1 rounded-lg bg-[#F4A261]/20 py-1.5 text-[11px] font-bold text-[#264653] hover:bg-[#F4A261]/30 dark:text-[#E9C46A]"
              >
                {bgLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Eraser className="h-3 w-3" />}
                BG রিমুভ
              </button>
              <button
                type="button"
                onClick={() => updateState((p) => ({ ...p, mainImage: "" }))}
                className="rounded-lg bg-[#E76F51]/15 py-1.5 text-[11px] font-bold text-[#E76F51]"
              >
                ছবি মুছুন
              </button>
            </div>
          )}
        </div>

        {/* Zoom / X / Y */}
        <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span>জুম</span>
              <span className="font-bold">{state.mainImageZoom}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={250}
              value={state.mainImageZoom}
              onChange={(e) => updateState((p) => ({ ...p, mainImageZoom: Number(e.target.value) }))}
              className="h-1.5 w-full accent-[#2A9D8F]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px]">
              X ({state.mainImageX})
              <input
                type="range"
                min={-300}
                max={300}
                value={state.mainImageX}
                onChange={(e) => updateState((p) => ({ ...p, mainImageX: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
            <label className="text-[11px]">
              Y ({state.mainImageY})
              <input
                type="range"
                min={-300}
                max={300}
                value={state.mainImageY}
                onChange={(e) => updateState((p) => ({ ...p, mainImageY: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => updateState((p) => ({ ...p, mainImageZoom: 100, mainImageX: 0, mainImageY: 0 }))}
            className="text-[11px] font-semibold text-[#2A9D8F] hover:underline"
          >
            ছবি আগের মতো করুন
          </button>
        </div>

        {/* Portrait Effects */}
        <div>
          <span className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-slate-200">
            ছবির ইফেক্ট ও স্টাইল
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {([
              { id: "normal", label: "স্বাভাবিক" },
              { id: "bw", label: "সাদাকালো" },
              { id: "neon-rim", label: "নিয়ন রিম" },
              { id: "duotone", label: "ডুয়োটোন" },
            ] as { id: PortraitEffect; label: string }[]).map((ef) => (
              <button
                key={ef.id}
                type="button"
                onClick={() => updateState((p) => ({ ...p, portraitEffect: ef.id }))}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  state.portraitEffect === ef.id
                    ? "bg-[#264653] text-[#E9C46A]"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                {ef.label}
              </button>
            ))}
          </div>
          {(state.portraitEffect === "neon-rim" || state.portraitEffect === "duotone") && (
            <label className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-white/5">
              <span>ইফেক্ট / রিম কালার</span>
              <input
                type="color"
                value={state.rimColor}
                onChange={(e) => updateState((p) => ({ ...p, rimColor: e.target.value }))}
                className="h-6 w-8 cursor-pointer rounded"
              />
            </label>
          )}
        </div>

        {/* Image Filters: Brightness, Contrast, Saturation, Blur */}
        <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
              ছবির কালার ও ফিল্টার
            </span>
            <button
              type="button"
              onClick={() =>
                updateState((p) => ({
                  ...p,
                  imgBrightness: 100,
                  imgContrast: 100,
                  imgSaturate: 100,
                  imgBlur: 0,
                }))
              }
              className="text-[10px] font-bold text-[#E76F51] hover:underline"
            >
              রিসেট
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px]">
              আলো ({state.imgBrightness ?? 100}%)
              <input
                type="range"
                min={50}
                max={160}
                value={state.imgBrightness ?? 100}
                onChange={(e) => updateState((p) => ({ ...p, imgBrightness: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
            <label className="text-[11px]">
              কনট্রাস্ট ({state.imgContrast ?? 100}%)
              <input
                type="range"
                min={50}
                max={160}
                value={state.imgContrast ?? 100}
                onChange={(e) => updateState((p) => ({ ...p, imgContrast: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
            <label className="text-[11px]">
              রঙ ({state.imgSaturate ?? 100}%)
              <input
                type="range"
                min={0}
                max={200}
                value={state.imgSaturate ?? 100}
                onChange={(e) => updateState((p) => ({ ...p, imgSaturate: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
            <label className="text-[11px]">
              ব্লার ({state.imgBlur ?? 0}px)
              <input
                type="range"
                min={0}
                max={12}
                value={state.imgBlur ?? 0}
                onChange={(e) => updateState((p) => ({ ...p, imgBlur: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
          </div>
        </div>

        {/* 2nd Split Panel Photo */}
        {template.supportsSplitPhoto && (
          <div className="space-y-2 rounded-xl border border-[#F4A261]/40 bg-[#F4A261]/10 p-3">
            <span className="block text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
              ২য় ছবি (স্প্লিট প্যানেল)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => secondImgInputRef.current?.click()}
                className="rounded-lg bg-[#264653] py-1.5 text-xs font-bold text-white"
              >
                {state.secondImage ? "২য় ছবি বদলান" : "২য় ছবি আপলোড"}
              </button>
              <button
                type="button"
                disabled={!state.secondImage}
                onClick={() => state.secondImage && onOpenCropper(state.secondImage, "second", 1)}
                className="rounded-lg bg-[#2A9D8F] py-1.5 text-xs font-bold text-white disabled:opacity-40"
              >
                ক্রপ
              </button>
            </div>
            <input
              ref={secondImgInputRef}
              type="file"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const url = await readFileAsDataUrl(f);
                updateState((p) => ({ ...p, secondImage: url }));
              }}
            />
            {state.secondImage && (
              <button
                type="button"
                onClick={() => updateState((p) => ({ ...p, secondImage: "" }))}
                className="w-full rounded-lg bg-[#E76F51]/20 py-1 text-[11px] font-bold text-[#E76F51]"
              >
                ২য় ছবি সরান
              </button>
            )}
          </div>
        )}

        {/* Questioner Avatar */}
        {template.supportsQuestionerPhoto && (
          <div className="space-y-2 rounded-xl border border-[#2A9D8F]/30 bg-[#2A9D8F]/10 p-3">
            <span className="block text-xs font-bold text-[#2A9D8F]">প্রশ্নকারীর ছবি (উপরের অংশ)</span>
            <button
              type="button"
              onClick={() => questionerImgInputRef.current?.click()}
              className="w-full rounded-lg bg-[#2A9D8F] py-1.5 text-xs font-bold text-white"
            >
              প্রশ্নকারীর ছবি যুক্ত করুন
            </button>
            <input
              ref={questionerImgInputRef}
              type="file"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const url = await readFileAsDataUrl(f);
                updateState((p) => ({ ...p, questionerImage: url }));
              }}
            />
          </div>
        )}

        {/* Custom PNG Frame Overlay */}
        <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-white/10">
          <span className="block text-xs font-bold text-[#264653] dark:text-slate-200">
            কাস্টম ফ্রেম PNG ওভারলে
          </span>
          <button
            type="button"
            onClick={() => framePngInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#2A9D8F] py-2 text-xs font-bold text-[#2A9D8F] hover:bg-[#2A9D8F]/10"
          >
            <Upload className="h-3.5 w-3.5" />
            নিজের PNG ফ্রেম আপলোড করুন
          </button>
          <input
            ref={framePngInputRef}
            type="file"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const url = await readFileAsDataUrl(f);
              updateState((p) => ({ ...p, customFramePng: url }));
            }}
          />
          {state.customFramePng && (
            <button
              type="button"
              onClick={() => updateState((p) => ({ ...p, customFramePng: "" }))}
              className="w-full rounded-lg bg-[#E76F51]/15 py-1 text-[11px] font-bold text-[#E76F51]"
            >
              কাস্টম ফ্রেম সরান
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==================== 5. LOGO PANEL ====================
  if (activeTab === "logo") {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
            কাস্টম লোগো ও ওয়াটারমার্ক
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#2A9D8F] py-2 text-xs font-bold text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              লোগো আপলোড
            </button>
            <button
              type="button"
              disabled={!state.logoImage}
              onClick={() => state.logoImage && onOpenCropper(state.logoImage, "logo", 1)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#264653] py-2 text-xs font-bold text-[#E9C46A] disabled:opacity-40"
            >
              <Crop className="h-3.5 w-3.5" />
              লোগো ক্রপ
            </button>
          </div>
          <input
            ref={logoInputRef}
            type="file"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const url = await readFileAsDataUrl(f);
              updateState((p) => ({ ...p, logoImage: url }));
            }}
          />
          {state.logoImage && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={bgLoading}
                onClick={async () => {
                  setBgLoading(true);
                  try {
                    const cleaned = await removeImageBackground(state.logoImage, 48);
                    updateState((p) => ({ ...p, logoImage: cleaned }));
                  } finally {
                    setBgLoading(false);
                  }
                }}
                className="flex items-center justify-center gap-1 rounded-lg bg-[#F4A261]/20 py-1.5 text-[11px] font-bold text-[#264653] hover:bg-[#F4A261]/30 dark:text-[#E9C46A]"
              >
                {bgLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Eraser className="h-3 w-3" />}
                BG রিমুভ
              </button>
              <button
                type="button"
                onClick={() => updateState((p) => ({ ...p, logoImage: "" }))}
                className="rounded-lg bg-[#E76F51]/15 py-1.5 text-[11px] font-bold text-[#E76F51]"
              >
                লোগো মুছুন
              </button>
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold dark:bg-white/5">
          <span>ডিফল্ট টেক্সট ওয়াটারমার্ক দেখান</span>
          <input
            type="checkbox"
            checked={state.showDefaultWatermark}
            onChange={(e) => updateState((p) => ({ ...p, showDefaultWatermark: e.target.checked }))}
            className="accent-[#2A9D8F]"
          />
        </label>

        <div>
          <label className="mb-1 block text-[11px] font-bold">পোর্টাল / ব্র্যান্ড নাম</label>
          <input
            type="text"
            value={state.portalName}
            onChange={(e) => updateState((p) => ({ ...p, portalName: e.target.value }))}
            className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-[11px] font-bold">লোগো শেপ</span>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: "original", label: "আসল" },
              { id: "square", label: "চার কোণা" },
              { id: "rounded", label: "রাউন্ডেড" },
              { id: "circle", label: "গোল" },
              { id: "pill", label: "পিল" },
            ] as { id: LogoShape; label: string }[]).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => updateState((p) => ({ ...p, logoShape: s.id }))}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  state.logoShape === s.id
                    ? "bg-[#264653] text-[#E9C46A]"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-[11px] font-bold">লোগো ব্যাকগ্রাউন্ড ব্যাজ</span>
          <div className="grid grid-cols-2 gap-1.5">
            {([
              { id: "none", label: "ব্যাজ ছাড়া" },
              { id: "glass", label: "হালকা গ্লাস" },
              { id: "white", label: "সাদা ব্যাজ" },
              { id: "auto", label: "অটো ব্যাজ" },
            ] as { id: LogoBadge; label: string }[]).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => updateState((p) => ({ ...p, logoBadge: b.id }))}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  state.logoBadge === b.id
                    ? "bg-[#2A9D8F] text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span>লোগো সাইজ</span>
              <span className="font-bold">{state.logoSize}%</span>
            </div>
            <input
              type="range"
              min={45}
              max={200}
              value={state.logoSize}
              onChange={(e) => updateState((p) => ({ ...p, logoSize: Number(e.target.value) }))}
              className="h-1.5 w-full accent-[#2A9D8F]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px]">
              X ({state.logoX})
              <input
                type="range"
                min={-400}
                max={200}
                value={state.logoX}
                onChange={(e) => updateState((p) => ({ ...p, logoX: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
            <label className="text-[11px]">
              Y ({state.logoY})
              <input
                type="range"
                min={-100}
                max={400}
                value={state.logoY}
                onChange={(e) => updateState((p) => ({ ...p, logoY: Number(e.target.value) }))}
                className="mt-1 h-1.5 w-full accent-[#2A9D8F]"
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 6. TEMPLATE SWITCHER PANEL ====================
  if (activeTab === "template") {
    return (
      <div className="space-y-3">
        {/* Save Current Design As Personal Template */}
        <div className="rounded-xl border border-[#2A9D8F]/30 bg-[#2A9D8F]/8 p-2.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold text-[#264653] dark:text-[#E9C46A]">
            <BookmarkPlus className="h-3.5 w-3.5 text-[#2A9D8F]" />
            বর্তমান ডিজাইন &quot;আমার টেমপ্লেট&quot; হিসেবে সেভ করুন
          </p>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={myTplName}
              onChange={(e) => setMyTplName(e.target.value)}
              placeholder="টেমপ্লেটের নাম..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-white/15 dark:bg-[#0d1b21]"
            />
            <button
              type="button"
              onClick={async () => {
                const saved = await savePersonalTemplate(myTplName || state.name, state);
                setMyTemplates((prev) => [saved, ...prev]);
                setMyTplName("");
              }}
              className="rounded-lg bg-[#264653] px-3 py-1.5 text-xs font-bold text-[#E9C46A] hover:opacity-95"
            >
              সেভ
            </button>
          </div>
          {myTemplates.length > 0 && (
            <div className="mt-2 space-y-1">
              {myTemplates.map((mt) => (
                <div
                  key={mt.id}
                  className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs dark:bg-[#0d1b21]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      const base = TEMPLATES.find((x) => x.slug === mt.baseSlug) ?? template;
                      onSwitchTemplate(base);
                      updateState((prev) => ({
                        ...mt.state,
                        id: prev.id,
                        headline: prev.headline,
                        mainImage: prev.mainImage,
                      }));
                    }}
                    className="truncate text-left font-bold text-[#264653] hover:text-[#2A9D8F] dark:text-white"
                  >
                    ★ {mt.name}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deletePersonalTemplate(mt.id);
                      setMyTemplates((prev) => prev.filter((x) => x.id !== mt.id));
                    }}
                    className="rounded p-1 text-[#E76F51] hover:bg-[#E76F51]/15"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={tplSearch}
            onChange={(e) => setTplSearch(e.target.value)}
            placeholder="টেমপ্লেট খুঁজুন..."
            className="w-full rounded-xl border border-[#264653]/15 bg-slate-50 py-2 pl-8 pr-3 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {(["সব", ...TEMPLATE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setTplCategory(cat)}
              className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                tplCategory === cat
                  ? "bg-[#264653] text-[#E9C46A]"
                  : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {filteredTemplates.slice(0, tplLimit).map((t) => {
            const active = t.slug === template.slug;
            const isViral = t.popularScore >= 95;
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => onSwitchTemplate(t)}
                className={`group flex flex-col overflow-hidden rounded-xl border text-left transition ${
                  active
                    ? "border-[#2A9D8F] bg-[#2A9D8F]/10 ring-2 ring-[#2A9D8F]/40"
                    : "border-slate-200 bg-white hover:border-[#2A9D8F]/60 hover:shadow-sm dark:border-white/10 dark:bg-[#0d1b21]"
                }`}
              >
                <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[#14242c]">
                  <TemplatePreviewCanvas
                    template={t}
                    className={
                      t.width === t.height
                        ? "h-full w-full object-cover"
                        : "max-h-full max-w-full object-contain"
                    }
                  />
                  {isViral && (
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-[#E76F51] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-xs">
                      🔥 ভাইরাল
                    </span>
                  )}
                  {active && (
                    <span className="absolute right-1.5 top-1.5 rounded-md bg-[#2A9D8F] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-xs">
                      চালু
                    </span>
                  )}
                </div>
                <div className="p-2">
                  <p className="truncate text-[11px] font-bold text-[#264653] dark:text-white">
                    {t.name}
                  </p>
                  <p className="truncate text-[9px] text-slate-500 dark:text-slate-400">
                    {t.category} · {t.width}×{t.height}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {tplLimit < filteredTemplates.length && (
          <button
            type="button"
            onClick={() => setTplLimit((n) => n + 24)}
            className="w-full rounded-xl bg-[#264653] py-2 text-xs font-extrabold text-[#E9C46A] hover:opacity-95"
          >
            আরও দেখুন ({filteredTemplates.length - tplLimit}টি বাকি)
          </button>
        )}
      </div>
    );
  }

  // ==================== 7. EXPORT PANEL ====================
  const remaining = Math.max(0, license.freeLimit - license.downloadsUsed);
  const isPro = license.plan !== "free";

  return (
    <div className="space-y-4">
      <div>
        <span className="mb-1.5 block text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
          ফাইল ফরম্যাট
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {([
            { id: "png", label: "PNG (HD)" },
            { id: "jpeg", label: "JPEG (ছোট)" },
            { id: "webp", label: "WebP (ওয়েব)" },
            { id: "svg", label: "SVG (ভেক্টর)" },
          ] as { id: ExportFormat; label: string }[]).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setExportFormat(f.id)}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                exportFormat === f.id
                  ? "bg-[#264653] text-[#E9C46A]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {(exportFormat === "jpeg" || exportFormat === "webp") && (
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span>কোয়ালিটি</span>
            <span className="font-bold">{exportQuality}%</span>
          </div>
          <input
            type="range"
            min={60}
            max={100}
            value={exportQuality}
            onChange={(e) => setExportQuality(Number(e.target.value))}
            className="h-1.5 w-full accent-[#2A9D8F]"
          />
        </div>
      )}

      <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-white/5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#264653] dark:text-[#E9C46A]">কাস্টম সাইজ (px)</span>
          <button
            type="button"
            onClick={() => updateState((p) => ({ ...p, customWidth: undefined, customHeight: undefined }))}
            className="text-[10px] font-bold text-[#E76F51] hover:underline"
          >
            ডিফল্ট
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[10px] text-slate-500">
            প্রস্থ (W)
            <input
              type="number"
              min={400}
              max={3000}
              value={template.width}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= 400 && v <= 3000) updateState((p) => ({ ...p, customWidth: v }));
              }}
              className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </label>
          <label className="text-[10px] text-slate-500">
            উচ্চতা (H)
            <input
              type="number"
              min={400}
              max={3000}
              value={template.height}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= 400 && v <= 3000) updateState((p) => ({ ...p, customHeight: v }));
              }}
              className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </label>
        </div>
        <div className="flex justify-between border-t border-slate-200/70 pt-2 dark:border-white/10">
          <span className="text-slate-500">প্ল্যান স্ট্যাটাস</span>
          <span className="font-bold text-[#2A9D8F]">
            {isPro ? `প্রো (${license.plan})` : `ফ্রি ট্রায়াল (${remaining}/${license.freeLimit} বাকি)`}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onDownload}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
      >
        <Download className="h-4 w-4" />
        কার্ড ডাউনলোড করুন
      </button>

      {!isPro && (
        <button
          type="button"
          onClick={onOpenLicense}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E9C46A] bg-[#E9C46A]/15 py-2.5 text-xs font-bold text-[#264653] dark:text-[#E9C46A]"
        >
          <KeyRound className="h-3.5 w-3.5" />
          লাইসেন্স কি অ্যাক্টিভ করুন
        </button>
      )}

      {isPro && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#2A9D8F]/15 py-2 text-xs font-bold text-[#2A9D8F]">
          <Sparkles className="h-3.5 w-3.5" />
          আনলিমিটেড HD ডাউনলোড চালু আছে
        </div>
      )}

      {/* Auto Facebook Caption & Hashtags Generator (3 Viral Styles + Auto-Copy) */}
      <div className="space-y-2 rounded-xl border border-[#264653]/15 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#264653] dark:text-[#E9C46A]">
            ভাইরাল ফেসবুক ক্যাপশন (৩ স্টাইল)
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(buildStyledCaption()).catch(() => {});
              setCaptionCopied(true);
              setTimeout(() => setCaptionCopied(false), 2000);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[#2A9D8F] px-2.5 py-1 text-[10px] font-bold text-white"
          >
            {captionCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {captionCopied ? "কপি হয়েছে" : "কপি করুন"}
          </button>
        </div>
        <div className="flex gap-1">
          {(
            [
              { id: "breaking", label: "ব্রেকিং" },
              { id: "poll", label: "প্রশ্ন/পোল" },
              { id: "short", label: "সংক্ষিপ্ত" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCaptionStyle(s.id)}
              className={`flex-1 rounded-lg py-1 text-[10px] font-bold transition ${
                captionStyle === s.id
                  ? "bg-[#264653] text-[#E9C46A]"
                  : "bg-white text-slate-600 dark:bg-[#0d1b21] dark:text-slate-300"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <pre className="max-h-28 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-2 font-sans text-[11px] leading-relaxed text-slate-700 dark:bg-[#0d1b21] dark:text-slate-300">
          {buildStyledCaption()}
        </pre>
        <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={autoCopyCaption}
            onChange={(e) => {
              const v = e.target.checked;
              setAutoCopyCaption(v);
              if (typeof window !== "undefined") {
                localStorage.setItem("pc_auto_copy_caption", v ? "1" : "0");
              }
            }}
            className="accent-[#2A9D8F]"
          />
          ডাউনলোডের সাথে ক্যাপশন অটো-কপি করুন
        </label>
      </div>
    </div>
  );
}
