"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Crop, RotateCcw, X, ZoomIn } from "lucide-react";

interface Props {
  open: boolean;
  imageSrc: string;
  title?: string;
  defaultAspect?: number; // width/height, e.g. 1, 16/9, 4/5
  onClose: () => void;
  onApply: (croppedDataUrl: string) => void;
}

const ASPECTS = [
  { label: "১:১ (স্কয়ার)", value: 1 },
  { label: "১৬:৯ (থাম্বনেইল)", value: 16 / 9 },
  { label: "৪:৫ (পোর্ট্রেট)", value: 4 / 5 },
  { label: "৩:২ (নিউজ)", value: 3 / 2 },
];

export function ImageCropperModal({
  open,
  imageSrc,
  title = "ছবি ক্রপ করুন",
  defaultAspect = 1,
  onClose,
  onApply,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [aspect, setAspect] = useState(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  useEffect(() => {
    if (!open || !imageSrc) return;
    setAspect(defaultAspect);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      drawPreview();
    };
    img.src = imageSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, imageSrc]);

  const drawPreview = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = "#0f1c22";
    ctx.fillRect(0, 0, cw, ch);

    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom;
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (cw - dw) / 2 + offset.x;
    const dy = (ch - dh) / 2 + offset.y;

    ctx.drawImage(img, dx, dy, dw, dh);

    // Subtle rule-of-thirds grid
    ctx.strokeStyle = "rgba(233, 196, 106, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cw / 3, 0);
    ctx.lineTo(cw / 3, ch);
    ctx.moveTo((cw * 2) / 3, 0);
    ctx.lineTo((cw * 2) / 3, ch);
    ctx.moveTo(0, ch / 3);
    ctx.lineTo(cw, ch / 3);
    ctx.moveTo(0, (ch * 2) / 3);
    ctx.lineTo(cw, (ch * 2) / 3);
    ctx.stroke();
  };

  useEffect(() => {
    if (open) drawPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspect, zoom, offset, open]);

  if (!open) return null;

  const previewW = 460;
  const previewH = Math.round(previewW / aspect);

  const handleApply = () => {
    const img = imgRef.current;
    if (!img) return;
    const outW = 1200;
    const outH = Math.round(outW / aspect);
    const out = document.createElement("canvas");
    out.width = outW;
    out.height = outH;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    const ratio = outW / previewW;
    const scale = Math.max(outW / img.naturalWidth, outH / img.naturalHeight) * zoom;
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (outW - dw) / 2 + offset.x * ratio;
    const dy = (outH - dh) / 2 + offset.y * ratio;
    ctx.drawImage(img, dx, dy, dw, dh);
    onApply(out.toDataURL("image/png"));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-[#2A9D8F]/25 bg-white p-5 shadow-2xl dark:bg-[#13262f]">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-[#264653] dark:text-white">
            <Crop className="h-4 w-4 text-[#2A9D8F]" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {ASPECTS.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => setAspect(a.value)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                Math.abs(aspect - a.value) < 0.02
                  ? "bg-[#264653] text-[#E9C46A]"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="flex max-h-[380px] items-center justify-center overflow-hidden rounded-xl bg-[#0f1c22] p-2">
          <canvas
            ref={canvasRef}
            width={previewW}
            height={previewH}
            onPointerDown={(e) => {
              setDragging(true);
              dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
            }}
            onPointerMove={(e) => {
              if (!dragging) return;
              setOffset({
                x: dragStart.current.ox + (e.clientX - dragStart.current.x),
                y: dragStart.current.oy + (e.clientY - dragStart.current.y),
              });
            }}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            className="max-h-[350px] w-auto cursor-grab rounded-lg active:cursor-grabbing"
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <ZoomIn className="h-4 w-4 text-[#2A9D8F]" />
          <input
            type="range"
            min={0.6}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="h-2 flex-1 accent-[#2A9D8F]"
          />
          <span className="w-12 text-right text-xs font-semibold text-slate-600 dark:text-slate-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200"
            title="রিসেট"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-white/15 dark:text-slate-300"
          >
            বাতিল
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex items-center gap-1.5 rounded-xl bg-[#2A9D8F] px-4 py-2 text-xs font-bold text-white hover:bg-[#238579]"
          >
            <Check className="h-4 w-4" />
            ক্রপ প্রয়োগ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
