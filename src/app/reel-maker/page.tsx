"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getBrandKit } from "@/lib/db";

interface ReelTheme {
  id: string;
  label: string;
  topColor: string;
  midColor: string;
  quoteColor: string;
  borderColor: string;
}

const REEL_THEMES: ReelTheme[] = [
  {
    id: "crimson-grid",
    label: "ক্রিমসন গ্রিড (ভাইরাল)",
    topColor: "#560808",
    midColor: "#050505",
    quoteColor: "#F4EB9C",
    borderColor: "rgba(255,255,255,0.55)",
  },
  {
    id: "midnight-gold",
    label: "মিডনাইট গোল্ড",
    topColor: "#0F1D3A",
    midColor: "#04060D",
    quoteColor: "#FDE68A",
    borderColor: "rgba(233,196,106,0.65)",
  },
  {
    id: "cyber-neon",
    label: "সাইবার নিওন",
    topColor: "#082F49",
    midColor: "#030712",
    quoteColor: "#67E8F9",
    borderColor: "rgba(0,245,212,0.65)",
  },
  {
    id: "emerald-heritage",
    label: "রয়েল এমারেল্ড",
    topColor: "#064E3B",
    midColor: "#02130E",
    quoteColor: "#FEF08A",
    borderColor: "rgba(167,243,208,0.6)",
  },
];

type MediaFilter = "bw" | "normal" | "cinematic" | "vintage";

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function ReelMakerPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  const [theme, setTheme] = useState<ReelTheme>(REEL_THEMES[0]);
  const [filter, setFilter] = useState<MediaFilter>("bw");
  const [quoteText, setQuoteText] = useState(
    "বড় স্বপ্ন দেখতে সাহস লাগে, আর তা বাস্তবায়নে লাগে প্রতিদিনকার অবিচল পরিশ্রম ও সততা"
  );
  const [speaker, setSpeaker] = useState("ড. তানভীর আহমেদ");
  const [brandShort, setBrandShort] = useState("PC");
  const [website, setWebsite] = useState("photocardnews.com");
  const [fontSize, setFontSize] = useState(44);
  const [mediaType, setMediaType] = useState<"photo" | "video">("photo");
  const [videoSrc, setVideoSrc] = useState<string>("");
  const [playing, setPlaying] = useState(true);
  const [kenBurns, setKenBurns] = useState(true);
  const [durationSec, setDurationSec] = useState(6);
  const [recording, setRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");

  // Load Brand Kit + default sample photo
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = "/samples/speaker-portrait.jpg";
    img.onload = () => {
      imgRef.current = img;
    };

    getBrandKit()
      .then((kit) => {
        if (!kit) return;
        if (kit.websiteUrl) setWebsite(kit.websiteUrl.replace(/^https?:\/\//, ""));
        if (kit.portalName) setBrandShort(kit.portalName.slice(0, 28));
        if (kit.logoImage) {
          const lImg = new Image();
          lImg.src = kit.logoImage;
          lImg.onload = () => {
            logoImgRef.current = lImg;
          };
        }
      })
      .catch(() => {});
  }, []);

  const drawFrame = useCallback(
    (progress01: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const W = 1080;
      const H = 1920;

      // 1. Deep Crimson-to-Black Top & Bottom Vignette Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, theme.topColor);
      bgGrad.addColorStop(0.24, theme.midColor);
      bgGrad.addColorStop(0.76, theme.midColor);
      bgGrad.addColorStop(1, theme.topColor);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Subtle Dark Square Grid Texture (top & bottom bands)
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.055)";
      ctx.lineWidth = 1.5;
      const gridStep = 48;
      for (let x = 0; x <= W; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Subtle editorial dust / grain speckles on top & bottom edges
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197 + 43) % W);
        const sy = i % 2 === 0 ? ((i * 89) % 340) : H - ((i * 83) % 340);
        ctx.fillRect(sx, sy, (i % 3) + 1.5, (i % 3) + 1.5);
      }
      ctx.restore();

      // 4. Center Media Area (4:3 near-square framed with Reels safe zones)
      const mediaY = 470;
      const mediaH = 860;

      // Brand Header Strip right above media box
      const headerY = mediaY - 52;
      ctx.save();
      if (logoImgRef.current && logoImgRef.current.naturalWidth > 0) {
        const lh = 40;
        const lw = (logoImgRef.current.naturalWidth / logoImgRef.current.naturalHeight) * lh;
        ctx.drawImage(logoImgRef.current, 42, headerY - 6, Math.min(lw, 180), lh);
      } else {
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `900 34px "Hind Siliguri", sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(brandShort || "PC", 42, headerY);
      }

      // Right Website URL + Globe
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = `600 26px "Hind Siliguri", sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText(`🌐 ${website}`, W - 42, headerY + 4);
      ctx.restore();

      // Draw Video or Photo inside center media frame
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, mediaY, W, mediaH);
      ctx.clip();

      if (filter === "bw") {
        ctx.filter = "grayscale(100%) contrast(122%) brightness(96%)";
      } else if (filter === "cinematic") {
        ctx.filter = "contrast(118%) saturate(115%) brightness(92%)";
      } else if (filter === "vintage") {
        ctx.filter = "sepia(38%) contrast(108%) brightness(96%)";
      } else {
        ctx.filter = "none";
      }

      const source =
        mediaType === "video" && videoRef.current && videoRef.current.readyState >= 2
          ? videoRef.current
          : imgRef.current;

      if (source) {
        const sw =
          source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
        const sh =
          source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
        if (sw > 0 && sh > 0) {
          const baseScale = Math.max(W / sw, mediaH / sh);
          const kbScale = mediaType === "photo" && kenBurns ? 1 + progress01 * 0.09 : 1;
          const drawW = sw * baseScale * kbScale;
          const drawH = sh * baseScale * kbScale;
          const dx = (W - drawW) / 2;
          const dy = mediaY + (mediaH - drawH) / 2;
          ctx.drawImage(source, dx, dy, drawW, drawH);
        }
      } else {
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, mediaY, W, mediaH);
      }
      ctx.restore();

      // 5. Translucent Glassmorphic Quote Box overlapping bottom of media frame
      const boxMargin = 54;
      const boxW = W - boxMargin * 2;
      const innerPadX = 44;
      const innerPadY = 34;
      const maxTextW = boxW - innerPadX * 2;

      ctx.save();
      ctx.font = `700 ${fontSize}px "Hind Siliguri", sans-serif`;

      // Build word tokens with color (quote = pale gold, speaker = pure white)
      const quoteClean = quoteText.trim();
      const speakerClean = speaker.trim();
      const tokens: { text: string; color: string }[] = [];
      for (const word of quoteClean.split(/\s+/).filter(Boolean)) {
        tokens.push({ text: word, color: theme.quoteColor });
      }
      if (speakerClean) {
        if (tokens.length > 0 && !tokens[tokens.length - 1].text.endsWith(":")) {
          tokens[tokens.length - 1].text += ":";
        }
        for (const word of speakerClean.split(/\s+/).filter(Boolean)) {
          tokens.push({ text: word, color: "#FFFFFF" });
        }
      }

      // Word wrap into lines
      const lines: { text: string; color: string }[][] = [];
      let curLine: { text: string; color: string }[] = [];
      let curW = 0;
      const spaceW = ctx.measureText(" ").width;

      for (const tok of tokens) {
        const tw = ctx.measureText(tok.text).width;
        if (curLine.length > 0 && curW + spaceW + tw > maxTextW) {
          lines.push(curLine);
          curLine = [tok];
          curW = tw;
        } else {
          curW += (curLine.length > 0 ? spaceW : 0) + tw;
          curLine.push(tok);
        }
      }
      if (curLine.length > 0) lines.push(curLine);

      const lineH = Math.round(fontSize * 1.42);
      const boxH = Math.max(180, lines.length * lineH + innerPadY * 2);
      const boxY = mediaY + mediaH - Math.round(boxH * 0.62);

      // Glassmorphic translucent fill + crisp light border
      drawRoundedRectPath(ctx, boxMargin, boxY, boxW, boxH, 22);
      ctx.fillStyle = "rgba(10, 12, 14, 0.78)";
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 32;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = theme.borderColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Render centered two-tone inline lines
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const startY = boxY + innerPadY + lineH / 2;

      lines.forEach((line, li) => {
        const lineW =
          line.reduce((acc, t) => acc + ctx.measureText(t.text).width, 0) +
          spaceW * Math.max(0, line.length - 1);
        let drawX = boxMargin + (boxW - lineW) / 2;
        const drawY = startY + li * lineH;
        for (const t of line) {
          ctx.fillStyle = t.color;
          ctx.fillText(t.text, drawX, drawY);
          drawX += ctx.measureText(t.text).width + spaceW;
        }
      });

      ctx.restore();
    },
    [theme, filter, quoteText, speaker, brandShort, website, fontSize, mediaType, kenBurns]
  );

  // Live animation loop
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = ((now - start) / 1000) % Math.max(2, durationSec);
      drawFrame(elapsed / Math.max(2, durationSec));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drawFrame, durationSec]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    img.onload = () => {
      imgRef.current = img;
      setMediaType("photo");
      setStatusMsg("ছবি লোড হয়েছে!");
    };
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setMediaType("video");
    setPlaying(true);
    setStatusMsg("ভিডিও ক্লিপ লোড হয়েছে!");
    setTimeout(() => {
      videoRef.current?.play().catch(() => {});
    }, 150);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png", 1);
    a.download = `photo-card-reel-${Date.now()}.png`;
    a.click();
    setStatusMsg("৯:১৬ HD PNG ডাউনলোড হয়েছে!");
  };

  const exportVideoReel = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      setStatusMsg("এই ব্রাউজারে ভিডিও রেকর্ডিং সাপোর্ট নেই—Chrome/Edge ব্যবহার করুন।");
      return;
    }
    setRecording(true);
    setRecordProgress(0);
    setStatusMsg("৯:১৬ ভিডিও রিলস তৈরি হচ্ছে... অনুগ্রহ করে অপেক্ষা করুন।");

    try {
      const stream = canvas.captureStream(30);
      const v = videoRef.current;
      let recordSec = durationSec;

      if (mediaType === "video" && v) {
        v.currentTime = 0;
        v.muted = false;
        await v.play().catch(() => {});
        if (v.duration && isFinite(v.duration)) {
          recordSec = Math.min(30, Math.max(3, Math.ceil(v.duration)));
        }
        // Attach original video audio track if browser supports captureStream on video
        const vWithCapture = v as HTMLVideoElement & {
          captureStream?: () => MediaStream;
        };
        if (typeof vWithCapture.captureStream === "function") {
          const vStream = vWithCapture.captureStream();
          vStream.getAudioTracks().forEach((t) => stream.addTrack(t));
        }
      }

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 5_000_000,
      });

      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `photo-card-viral-reel-${Date.now()}.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          resolve();
        };
      });

      recorder.start();
      const startTs = Date.now();
      const timer = setInterval(() => {
        const pct = Math.min(100, Math.round(((Date.now() - startTs) / (recordSec * 1000)) * 100));
        setRecordProgress(pct);
      }, 150);

      setTimeout(() => {
        clearInterval(timer);
        setRecordProgress(100);
        if (recorder.state !== "inactive") recorder.stop();
      }, recordSec * 1000);

      await done;
      setStatusMsg("৯:১৬ ভাইরাল ভিডিও রিলস সফলভাবে ডাউনলোড হয়েছে!");
    } catch {
      setStatusMsg("ভিডিও এক্সপোর্টে সমস্যা হয়েছে—আবার চেষ্টা করুন।");
    } finally {
      setRecording(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f8] dark:bg-[#0b1318]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E76F51]/15 px-3 py-0.5 text-xs font-extrabold text-[#E76F51]">
              <Film className="h-3.5 w-3.5" /> ভাইরাল ৯:১৬ ভিডিও ও ফটো রিলস মেকার
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              ফেসবুক রিলস ও শর্টস কার্ড স্টুডিও
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              ভিডিও ক্লিপ বা ছবি আপলোড করুন, বাংলা উক্তি লিখুন—১ ক্লিকে অডিওসহ ৯:১৬ রিলস ডাউনলোড করুন!
            </p>
          </div>
        </div>

        {/* Hidden video element driving canvas playback */}
        <video
          ref={videoRef}
          src={videoSrc || undefined}
          loop
          playsInline
          crossOrigin="anonymous"
          className="hidden"
        />

        <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
          {/* Live 9:16 Preview Phone */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-[330px] overflow-hidden rounded-[28px] border-4 border-[#264653] bg-black shadow-2xl">
              <canvas
                ref={canvasRef}
                width={1080}
                height={1920}
                className="block aspect-[9/16] w-full"
              />
            </div>

            {mediaType === "video" && (
              <button
                type="button"
                onClick={togglePlay}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#264653] px-4 py-2 text-xs font-bold text-[#E9C46A]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "ভিডিও পজ করুন" : "ভিডিও প্লে করুন"}
              </button>
            )}
          </div>

          {/* Controls Panel */}
          <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#111c22]">
            {/* Media Upload Buttons */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E76F51]/50 bg-[#E76F51]/8 px-4 py-3.5 text-xs font-extrabold text-[#E76F51] transition hover:bg-[#E76F51]/15">
                <Video className="h-4 w-4" />
                ভিডিও ক্লিপ আপলোড (.mp4)
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#2A9D8F]/50 bg-[#2A9D8F]/8 px-4 py-3.5 text-xs font-extrabold text-[#2A9D8F] transition hover:bg-[#2A9D8F]/15">
                <ImageIcon className="h-4 w-4" />
                ছবি আপলোড করুন (.jpg/.png)
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Theme Presets */}
            <div>
              <label className="mb-2 block text-xs font-extrabold text-[#264653] dark:text-[#E9C46A]">
                ব্যাকগ্রাউন্ড থিম
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {REEL_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      theme.id === t.id
                        ? "border-[#2A9D8F] bg-[#264653] text-[#E9C46A]"
                        : "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter & Motion */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  কালার ফিল্টার
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "bw", label: "B&W ভাইরাল" },
                      { id: "normal", label: "নরমাল" },
                      { id: "cinematic", label: "সিনেম্যাটিক" },
                      { id: "vintage", label: "ভিন্টেজ" },
                    ] as { id: MediaFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        filter === f.id
                          ? "bg-[#2A9D8F] text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  ভিডিওর সময় (ছবির জন্য): {durationSec} সেকেন্ড
                </label>
                <input
                  type="range"
                  min={4}
                  max={15}
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  className="w-full accent-[#2A9D8F]"
                />
                <label className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={kenBurns}
                    onChange={(e) => setKenBurns(e.target.checked)}
                    className="accent-[#2A9D8F]"
                  />
                  ছবিতে স্মুথ জুম অ্যানিমেশন (Ken Burns)
                </label>
              </div>
            </div>

            {/* Quote & Speaker */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                উক্তি / মূল শিরোনাম (থিমের অ্যাকসেন্ট রঙে দেখাবে)
              </label>
              <textarea
                rows={3}
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  বক্তার নাম (সাদা রঙে)
                </label>
                <input
                  type="text"
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  পেজ/চ্যানেল নাম
                </label>
                <input
                  type="text"
                  value={brandShort}
                  onChange={(e) => setBrandShort(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  ওয়েবসাইট লিংক
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                ফন্ট সাইজ: {fontSize}px
              </label>
              <input
                type="range"
                min={32}
                max={60}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[#2A9D8F]"
              />
            </div>

            {statusMsg && (
              <p className="rounded-xl bg-[#2A9D8F]/15 px-3.5 py-2 text-xs font-bold text-[#2A9D8F]">
                {statusMsg}
              </p>
            )}

            {/* Export Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={recording}
                onClick={exportVideoReel}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E76F51] to-[#F4A261] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {recording
                  ? `রিলস তৈরি হচ্ছে (${recordProgress}%)...`
                  : "৯:১৬ ভিডিও রিলস ডাউনলোড"}
              </button>

              <button
                type="button"
                onClick={downloadPng}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#264653] px-5 py-3.5 text-sm font-extrabold text-[#E9C46A] shadow-sm hover:opacity-95"
              >
                <Download className="h-4 w-4" />
                HD ফটো (PNG)
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
