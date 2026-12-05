"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ClipboardPaste,
  Download,
  FolderKanban,
  Hand,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  Loader2,
  Moon,
  Move,
  Palette,
  Pencil,
  Redo2,
  Share2,
  Sparkles,
  Sun,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { LicenseModal } from "@/components/LicenseModal";
import { EditorPanels, type EditorTab } from "@/components/editor/EditorPanels";
import { renderPhotoCardToCanvas, type CanvasObjectBox } from "@/lib/canvasRenderer";
import {
  DEFAULT_LICENSE,
  getBrandKit,
  getLicenseState,
  getProject,
  incrementDownloadCount,
  listCustomFonts,
  saveProject,
} from "@/lib/db";
import { registerCustomFont } from "@/lib/fonts";
import { createDefaultLayers, createProjectFromTemplate, smartSuggestHeadline } from "@/lib/projectFactory";
import { getTemplateBySlug } from "@/lib/templates";
import { PLATFORM_SIZE_PRESETS, PLATFORM_TABS, type PlatformKey } from "@/lib/canvasPresets";
import { generateId } from "@/lib/id";
import { generateSocialCaption } from "@/lib/stickers";
import type {
  CustomFontRecord,
  ExportFormat,
  LayerState,
  LicenseState,
  PhotoCardState,
  TemplateDefinition,
} from "@/types/photocard";

interface Props {
  slug: string;
  projectId: string;
}

const LEFT_TABS: { id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "text", label: "টেক্সট", icon: Type },
  { id: "image", label: "ছবি", icon: ImageIcon },
  { id: "style", label: "স্টাইল", icon: Sparkles },
  { id: "logo", label: "লোগো", icon: Palette },
  { id: "layers", label: "লেয়ার", icon: Layers },
  { id: "template", label: "টেমপ্লেট", icon: LayoutTemplate },
  { id: "export", label: "এক্সপোর্ট", icon: Share2 },
];

export function PhotoCardEditor({ slug, projectId }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dark, toggleDark } = useTheme();

  const [template, setTemplate] = useState<TemplateDefinition>(() => getTemplateBySlug(slug));
  const [state, setState] = useState<PhotoCardState>(() =>
    createProjectFromTemplate(getTemplateBySlug(slug), projectId)
  );
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("text");
  const [customFonts, setCustomFonts] = useState<CustomFontRecord[]>([]);

  // Undo/Redo history
  const [past, setPast] = useState<PhotoCardState[]>([]);
  const [future, setFuture] = useState<PhotoCardState[]>([]);

  // Canvas viewport controls
  const [zoom, setZoom] = useState(0.5);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panMode, setPanMode] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [dragTarget, setDragTarget] = useState<"image" | "headline" | "logo">("image");
  const [pencilMode, setPencilMode] = useState(false);
  const [pencilDraft, setPencilDraft] = useState<{
    x: number;
    y: number;
    text: string;
    size: number;
    color: string;
    bg: "none" | "dark" | "gold" | "teal" | "coral";
  } | null>(null);

  // URL fetcher
  const [urlInput, setUrlInput] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [toast, setToast] = useState("");

  // Export & modals
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
  const [exportQuality, setExportQuality] = useState(96);
  const [license, setLicense] = useState<LicenseState>(DEFAULT_LICENSE);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [sizePopoverOpen, setSizePopoverOpen] = useState(false);
  const [sizePlatformTab, setSizePlatformTab] = useState<PlatformKey>("facebook");
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [imageDragMode, setImageDragMode] = useState<"photo" | "frame">("photo");
  const [snapGuides, setSnapGuides] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [savedTime, setSavedTime] = useState("");
  const [cropper, setCropper] = useState<{
    open: boolean;
    src: string;
    target: "main" | "second" | "logo";
    aspect: number;
  }>({ open: false, src: "", target: "main", aspect: 1 });

  const effectiveTemplate = useMemo<TemplateDefinition>(
    () => ({
      ...template,
      width: Math.max(400, Math.min(3000, state.customWidth || template.width)),
      height: Math.max(400, Math.min(3000, state.customHeight || template.height)),
    }),
    [template, state.customWidth, state.customHeight]
  );

  const [objectBoxes, setObjectBoxes] = useState<CanvasObjectBox[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{
    active: boolean;
    mode: "move" | "resize";
    kind:
      | "pan"
      | "mainImage"
      | "mainPhotoInner"
      | "secondImage"
      | "badge"
      | "headline"
      | "speaker"
      | "footer"
      | "logo"
      | "extra-image"
      | "free-text";
    layerId?: string;
    corner?: "nw" | "ne" | "sw" | "se";
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origSize: number;
  }>({ active: false, mode: "move", kind: "pan", startX: 0, startY: 0, origX: 0, origY: 0, origSize: 100 });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
  }, []);

  const updateState = useCallback((updater: (prev: PhotoCardState) => PhotoCardState) => {
    setState((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setPast((p) => [...p.slice(-35), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setState((cur) => {
        setFuture((f) => [cur, ...f.slice(0, 35)]);
        return previous;
      });
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setState((cur) => {
        setPast((p) => [...p.slice(-35), cur]);
        return next;
      });
      return f.slice(1);
    });
  }, []);

  const fetchNewsUrl = useCallback(
    async (rawUrl: string) => {
      const cleaned = rawUrl.trim();
      if (!cleaned) return;
      setFetchingUrl(true);
      try {
        const res = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: cleaned }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "নিউজ লিংক ফেচ করা যায়নি।");
          return;
        }
        const hasTitle = Boolean(data.title && data.title.trim());
        const suggested = hasTitle ? smartSuggestHeadline(data.title) : null;
        updateState((prev) => ({
          ...prev,
          sourceUrl: data.url || prev.sourceUrl,
          name: hasTitle ? data.title.slice(0, 42) : prev.name,
          headline: suggested?.shortHeadline || prev.headline,
          highlightedWords: suggested ? suggested.suggestedHighlights : prev.highlightedWords,
          mainImage: data.proxiedImage || prev.mainImage,
          websiteUrl:
            data.domain && data.domain !== "news.google.com" ? data.domain : prev.websiteUrl,
          portalName:
            data.siteName && data.siteName.toLowerCase() !== "google news"
              ? data.siteName
              : prev.portalName,
        }));
        showToast(
          data.proxiedImage
            ? "নিউজের শিরোনাম ও ছবি লোড হয়েছে!"
            : "নিউজের শিরোনাম লোড হয়েছে! (পছন্দমতো ছবি আপলোড করে নিন)"
        );
      } catch {
        showToast("লিংক ফেচ করতে সমস্যা হয়েছে।");
      } finally {
        setFetchingUrl(false);
      }
    },
    [showToast, updateState]
  );

  // Initial load from IndexedDB + custom fonts + optional query params
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      setLicense(getLicenseState());
      const fonts = await listCustomFonts();
      for (const f of fonts) {
        await registerCustomFont(f.name, f.dataUrl);
      }
      if (mounted) setCustomFonts(fonts);

      const existing = await getProject(projectId);
      if (existing && mounted) {
        const tpl = getTemplateBySlug(existing.templateSlug);
        setTemplate(tpl);
        setState(existing);
        setUrlInput(existing.sourceUrl || "");
      } else if (mounted) {
        const tpl = getTemplateBySlug(slug);
        const kit = await getBrandKit();
        const badgeParam = searchParams.get("badge");
        const footerParam = searchParams.get("footer");
        const titleParam = searchParams.get("title");
        const sourceParam = searchParams.get("source");
        const imgParam = searchParams.get("img");
        const wParam = Number(searchParams.get("w"));
        const hParam = Number(searchParams.get("h"));
        const suggestedFromParam = titleParam ? smartSuggestHeadline(titleParam) : null;
        const initial = createProjectFromTemplate(tpl, projectId, kit, {
          ...(badgeParam ? { badgeText: badgeParam } : {}),
          ...(footerParam ? { footerCta: footerParam } : {}),
          ...(suggestedFromParam
            ? {
                name: titleParam!.slice(0, 42),
                headline: suggestedFromParam.shortHeadline,
                highlightedWords: suggestedFromParam.suggestedHighlights,
              }
            : {}),
          ...(sourceParam ? { portalName: sourceParam } : {}),
          ...(imgParam ? { mainImage: `/api/image-proxy?url=${encodeURIComponent(imgParam)}` } : {}),
          ...(wParam >= 300 && wParam <= 3000 ? { customWidth: wParam } : {}),
          ...(hParam >= 300 && hParam <= 3000 ? { customHeight: hParam } : {}),
        });
        setTemplate(tpl);
        setState(initial);

        const urlParam = searchParams.get("url");
        if (urlParam) {
          setUrlInput(urlParam);
          setTimeout(() => fetchNewsUrl(urlParam), 250);
        }
      }
      if (mounted) setReady(true);
    };
    init();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Fit canvas nicely into viewport on mount or template size change
  const fitToScreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scaleX = (rect.width - 80) / effectiveTemplate.width;
    const scaleY = (rect.height - 156) / effectiveTemplate.height;
    const best = Math.max(0.14, Math.min(1, Math.min(scaleX, scaleY)));
    setZoom(Number(best.toFixed(2)));
    setPan({ x: 0, y: 0 });
  }, [effectiveTemplate.width, effectiveTemplate.height]);

  useEffect(() => {
    fitToScreen();
  }, [fitToScreen]);

  // Render canvas whenever state or template changes and sync exact pixel bounding boxes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    renderPhotoCardToCanvas(canvas, state, effectiveTemplate).then((boxes) => {
      if (!cancelled) setObjectBoxes(boxes);
    });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && canvasRef.current) {
          renderPhotoCardToCanvas(canvasRef.current, state, effectiveTemplate).then((boxes) => {
            if (!cancelled) setObjectBoxes(boxes);
          });
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [state, effectiveTemplate]);

  // Debounced auto-save to IndexedDB
  const persistProject = useCallback(async () => {
    if (!ready) return;
    let thumb = state.thumbnailDataUrl;
    if (canvasRef.current) {
      try {
        const small = document.createElement("canvas");
        const ratio = 360 / effectiveTemplate.width;
        small.width = 360;
        small.height = Math.round(effectiveTemplate.height * ratio);
        const sctx = small.getContext("2d");
        if (sctx) {
          sctx.drawImage(canvasRef.current, 0, 0, small.width, small.height);
          thumb = small.toDataURL("image/jpeg", 0.72);
        }
      } catch {
        // Ignore thumbnail generation errors
      }
    }
    await saveProject({ ...state, thumbnailDataUrl: thumb });
    setSavedTime(
      new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })
    );
  }, [ready, state, effectiveTemplate.height, effectiveTemplate.width]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      persistProject();
    }, 900);
    return () => clearTimeout(timer);
  }, [persistProject, ready]);

  // Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+S, Space, Ctrl+V image paste)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.code === "Escape") {
        setSelectedObjectId(null);
        setSizePopoverOpen(false);
        setDownloadMenuOpen(false);
      }
      if (e.code === "Space" && !inInput) {
        e.preventDefault();
        setSpacePressed(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !inInput) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y" && !inInput) {
        e.preventDefault();
        handleRedo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        persistProject();
        showToast("প্রজেক্ট সেভ হয়েছে!");
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpacePressed(false);
    };
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (!file) continue;
          const reader = new FileReader();
          reader.onload = () => {
            updateState((p) => ({
              ...p,
              mainImage: String(reader.result),
              mainImageZoom: 100,
              mainImageX: 0,
              mainImageY: 0,
            }));
            showToast("ক্লিপবোর্ড থেকে ছবি পেস্ট হয়েছে!");
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("paste", onPaste);
    };
  }, [handleRedo, handleUndo, persistProject, showToast, updateState]);

  const handleClipboardButton = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith("image/"));
        if (imgType) {
          const blob = await item.getType(imgType);
          const reader = new FileReader();
          reader.onload = () => {
            updateState((p) => ({ ...p, mainImage: String(reader.result) }));
            showToast("ছবি পেস্ট হয়েছে!");
          };
          reader.readAsDataURL(blob);
          return;
        }
      }
      showToast("ক্লিপবোর্ডে কোনো ছবি পাওয়া যায়নি।");
    } catch {
      showToast("ছবি পেস্ট করতে Ctrl+V চাপুন।");
    }
  };

  const handleApplyBrandKit = async () => {
    const kit = await getBrandKit();
    updateState((prev) => ({
      ...prev,
      portalName: kit.portalName || prev.portalName,
      websiteUrl: kit.websiteUrl || prev.websiteUrl,
      footerCta: kit.footerCta || prev.footerCta,
      logoImage: kit.logoImage || prev.logoImage,
      logoShape: kit.logoShape,
      logoBadge: kit.logoBadge,
      fontFamily: kit.defaultFont || prev.fontFamily,
      colors: {
        ...prev.colors,
        highlightColor: kit.highlightColor || prev.colors.highlightColor,
      },
    }));
    showToast("ব্র্যান্ড কিট প্রয়োগ করা হয়েছে!");
  };

  const handleSwitchTemplate = (nextTpl: TemplateDefinition) => {
    setTemplate(nextTpl);
    updateState((prev) => {
      const customLayers = prev.layers.filter((l) => l.type !== "base");
      const isDefaultSample = !prev.mainImage || prev.mainImage.startsWith("/samples/");
      const nextMainImg = isDefaultSample
        ? nextTpl.defaultMainImage ?? prev.mainImage
        : prev.mainImage;
      const nextSecondImg =
        prev.secondImage && !prev.secondImage.startsWith("/samples/")
          ? prev.secondImage
          : nextTpl.defaultSecondImage ?? prev.secondImage;
      const nextQuestionerImg =
        prev.questionerImage && !prev.questionerImage.startsWith("/samples/")
          ? prev.questionerImage
          : nextTpl.defaultQuestionerImage ?? prev.questionerImage;

      const nextState: PhotoCardState = {
        ...prev,
        name: prev.name === template.name ? nextTpl.name : prev.name,
        templateSlug: nextTpl.slug,
        customWidth: undefined,
        customHeight: undefined,
        colors: { ...nextTpl.colors },
        layers: [...createDefaultLayers(nextTpl), ...customLayers],
        mainImage: nextMainImg,
        secondImage: nextSecondImg,
        questionerImage: nextQuestionerImg,
        mainImageZoom: 100,
        mainImageX: 0,
        mainImageY: 0,
        imageFrameX: 0,
        imageFrameY: 0,
        imageFrameScale: 100,
        badgeX: 0,
        badgeY: 0,
        badgeScale: 100,
        footerX: 0,
        footerY: 0,
        footerScale: 100,
        speakerX: 0,
        speakerY: 0,
        speakerScale: 100,
        headlineX: 0,
        headlineY: 0,
        logoX: 0,
        logoY: 0,
        rimColor: nextTpl.colors.accent,
        speakerName: prev.speakerName || nextTpl.defaultSpeaker || "বক্তার নাম",
        speakerDesignation: prev.speakerDesignation || nextTpl.defaultDesignation || "পরিচয় / পদবি",
        questionText: prev.questionText || nextTpl.defaultQuestion || "",
        questionerName: prev.questionerName || nextTpl.defaultQuestioner || "",
        questionDate: prev.questionDate || nextTpl.defaultQuestionDate || "",
      };
      saveProject(nextState).catch(() => {});
      return nextState;
    });
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/editor/${nextTpl.slug}/${projectId}`);
    }
    showToast(`টেমপ্লেট পরিবর্তন: ${nextTpl.name}`);
  };

  const handleDownload = (fmtOverride?: ExportFormat) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fmt = fmtOverride ?? exportFormat;
    if (fmtOverride) setExportFormat(fmtOverride);
    setDownloadMenuOpen(false);

    if (license.plan === "free" && license.downloadsUsed >= license.freeLimit) {
      setLicenseOpen(true);
      showToast("ফ্রি ট্রায়াল শেষ! লাইসেন্স কি অ্যাক্টিভ করুন।");
      return;
    }

    const safeName =
      state.name.replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g, "_").slice(0, 40) || "photo_card";

    if (fmt === "svg") {
      const pngDataUrl = canvas.toDataURL("image/png");
      const svgMarkup = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${effectiveTemplate.width}" height="${effectiveTemplate.height}" viewBox="0 0 ${effectiveTemplate.width} ${effectiveTemplate.height}">\n  <image width="${effectiveTemplate.width}" height="${effectiveTemplate.height}" href="${pngDataUrl}" />\n</svg>`;
      const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${safeName}.svg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } else {
      const mime =
        fmt === "jpeg"
          ? "image/jpeg"
          : fmt === "webp"
          ? "image/webp"
          : "image/png";
      const ext = fmt === "jpeg" ? "jpg" : fmt;
      const dataUrl = canvas.toDataURL(mime, exportQuality / 100);

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${safeName}.${ext}`;
      a.click();
    }

    const updated = incrementDownloadCount();
    setLicense(updated);
    if (typeof window !== "undefined" && localStorage.getItem("pc_auto_copy_caption") !== "0") {
      const caption = generateSocialCaption({
        headline: state.headline,
        subheading: state.subheading,
        category: effectiveTemplate.category,
        websiteUrl: state.websiteUrl,
        sourceUrl: state.sourceUrl,
      });
      navigator.clipboard?.writeText(caption).catch(() => {});
      showToast(`HD ${fmt.toUpperCase()} ডাউনলোড ও ফেসবুক ক্যাপশন অটো-কপি হয়েছে!`);
    } else {
      showToast(`HD ${fmt.toUpperCase()} ডাউনলোড হয়েছে!`);
    }
  };

  const startObjectDrag = (
    e: React.PointerEvent,
    box: CanvasObjectBox,
    mode: "move" | "resize",
    corner?: "nw" | "ne" | "sw" | "se"
  ) => {
    if (pencilMode || panMode || spacePressed) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedObjectId(box.id);
    // Record undo snapshot before drag/resize starts
    setPast((p) => [...p.slice(-35), state]);
    setFuture([]);

    let origX = 0;
    let origY = 0;
    let origSize = 100;
    let effectiveKind: typeof draggingRef.current.kind = box.kind;

    if (box.kind === "mainImage") {
      if (imageDragMode === "photo") {
        effectiveKind = "mainPhotoInner";
        origX = state.mainImageX;
        origY = state.mainImageY;
        origSize = state.mainImageZoom;
      } else {
        effectiveKind = "mainImage";
        origX = state.imageFrameX ?? 0;
        origY = state.imageFrameY ?? 0;
        origSize = state.imageFrameScale ?? 100;
      }
    } else if (box.kind === "secondImage") {
      origX = state.secondImageX;
      origY = state.secondImageY;
      origSize = state.secondImageZoom;
    } else if (box.kind === "badge") {
      origX = state.badgeX ?? 0;
      origY = state.badgeY ?? 0;
      origSize = state.badgeScale ?? 100;
    } else if (box.kind === "speaker") {
      origX = state.speakerX ?? 0;
      origY = state.speakerY ?? 0;
      origSize = state.speakerScale ?? 100;
    } else if (box.kind === "footer") {
      origX = state.footerX ?? 0;
      origY = state.footerY ?? 0;
      origSize = state.footerScale ?? 100;
    } else if (box.kind === "headline") {
      origX = state.headlineX;
      origY = state.headlineY;
      origSize = state.fontSizePct;
    } else if (box.kind === "logo") {
      origX = state.logoX;
      origY = state.logoY;
      origSize = state.logoSize;
    } else {
      const layer = state.layers.find((l) => l.id === box.id);
      origX = layer?.x ?? box.x;
      origY = layer?.y ?? box.y;
      origSize = box.kind === "extra-image" ? layer?.width ?? box.width : layer?.fontSize ?? 42;
    }

    draggingRef.current = {
      active: true,
      mode,
      kind: effectiveKind,
      layerId: box.id,
      corner,
      startX: e.clientX,
      startY: e.clientY,
      origX,
      origY,
      origSize,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pencilMode && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const cx = Math.round(((e.clientX - rect.left) / rect.width) * effectiveTemplate.width);
      const cy = Math.round(((e.clientY - rect.top) / rect.height) * effectiveTemplate.height);
      setPencilDraft({
        x: Math.max(20, Math.min(effectiveTemplate.width - 120, cx)),
        y: Math.max(20, Math.min(effectiveTemplate.height - 60, cy)),
        text: "",
        size: 44,
        color: "#FFFFFF",
        bg: "dark",
      });
      setPencilMode(false);
      return;
    }

    if (panMode || spacePressed) {
      draggingRef.current = {
        active: true,
        mode: "move",
        kind: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origX: pan.x,
        origY: pan.y,
        origSize: 100,
      };
      return;
    }

    setSelectedObjectId(null);
  };

  const handlePointerMoveCore = useCallback(
    (clientX: number, clientY: number) => {
      if (!draggingRef.current.active) return;
      const d = draggingRef.current;
      const dx = clientX - d.startX;
      const dy = clientY - d.startY;

      if (d.kind === "pan") {
        setPan({ x: d.origX + dx, y: d.origY + dy });
        return;
      }

      const scaledDx = Math.round(dx / zoom);
      const scaledDy = Math.round(dy / zoom);

      if (d.mode === "move") {
        let nextX = d.origX + scaledDx;
        let nextY = d.origY + scaledDy;
        let snapV = false;
        let snapH = false;

        // Canva-style magnetic Snap-to-Center within 12px
        if (Math.abs(nextX) <= 12) {
          nextX = 0;
          snapV = true;
        }
        if (Math.abs(nextY) <= 12) {
          nextY = 0;
          snapH = true;
        }
        setSnapGuides({ v: snapV, h: snapH });

        if (d.kind === "mainPhotoInner") {
          setState((p) => ({ ...p, mainImageX: nextX, mainImageY: nextY }));
        } else if (d.kind === "mainImage") {
          setState((p) => ({ ...p, imageFrameX: nextX, imageFrameY: nextY }));
        } else if (d.kind === "secondImage") {
          setState((p) => ({ ...p, secondImageX: nextX, secondImageY: nextY }));
        } else if (d.kind === "badge") {
          setState((p) => ({ ...p, badgeX: nextX, badgeY: nextY }));
        } else if (d.kind === "speaker") {
          setState((p) => ({ ...p, speakerX: nextX, speakerY: nextY }));
        } else if (d.kind === "footer") {
          setState((p) => ({ ...p, footerX: nextX, footerY: nextY }));
        } else if (d.kind === "headline") {
          setState((p) => ({ ...p, headlineX: nextX, headlineY: nextY }));
        } else if (d.kind === "logo") {
          setState((p) => ({ ...p, logoX: nextX, logoY: nextY }));
        } else if (d.layerId) {
          setState((p) => ({
            ...p,
            layers: p.layers.map((l) =>
              l.id === d.layerId ? { ...l, x: d.origX + scaledDx, y: d.origY + scaledDy } : l
            ),
          }));
        }
        return;
      }

      // Corner-handle Resize mode
      const signX = d.corner === "nw" || d.corner === "sw" ? -1 : 1;
      const signY = d.corner === "nw" || d.corner === "ne" ? -1 : 1;
      const delta = Math.round((scaledDx * signX + scaledDy * signY) / 2);

      if (d.kind === "mainPhotoInner") {
        const nextZoom = Math.max(50, Math.min(260, Math.round(d.origSize + delta * 0.25)));
        setState((p) => ({ ...p, mainImageZoom: nextZoom }));
      } else if (d.kind === "mainImage") {
        const nextScale = Math.max(40, Math.min(180, Math.round(d.origSize + delta * 0.22)));
        setState((p) => ({ ...p, imageFrameScale: nextScale }));
      } else if (d.kind === "secondImage") {
        const nextZoom = Math.max(50, Math.min(250, Math.round(d.origSize + delta * 0.25)));
        setState((p) => ({ ...p, secondImageZoom: nextZoom }));
      } else if (d.kind === "badge") {
        const nextScale = Math.max(50, Math.min(220, Math.round(d.origSize + delta * 0.45)));
        setState((p) => ({ ...p, badgeScale: nextScale }));
      } else if (d.kind === "speaker") {
        const nextScale = Math.max(60, Math.min(180, Math.round(d.origSize + delta * 0.35)));
        setState((p) => ({ ...p, speakerScale: nextScale }));
      } else if (d.kind === "footer") {
        const nextScale = Math.max(60, Math.min(180, Math.round(d.origSize + delta * 0.35)));
        setState((p) => ({ ...p, footerScale: nextScale }));
      } else if (d.kind === "headline") {
        const nextPct = Math.max(55, Math.min(185, Math.round(d.origSize + delta * 0.25)));
        setState((p) => ({ ...p, fontSizePct: nextPct }));
      } else if (d.kind === "logo") {
        const nextSize = Math.max(35, Math.min(250, Math.round(d.origSize + delta * 0.5)));
        setState((p) => ({ ...p, logoSize: nextSize }));
      } else if (d.kind === "extra-image" && d.layerId) {
        const nextW = Math.max(60, Math.min(effectiveTemplate.width, d.origSize + delta * 2));
        setState((p) => ({
          ...p,
          layers: p.layers.map((l) => (l.id === d.layerId ? { ...l, width: nextW } : l)),
        }));
      } else if (d.kind === "free-text" && d.layerId) {
        const nextFont = Math.max(16, Math.min(140, Math.round(d.origSize + delta * 0.25)));
        setState((p) => ({
          ...p,
          layers: p.layers.map((l) => (l.id === d.layerId ? { ...l, fontSize: nextFont } : l)),
        }));
      }
    },
    [effectiveTemplate.width, zoom]
  );

  useEffect(() => {
    const onWinMove = (e: PointerEvent) => {
      if (!draggingRef.current.active) return;
      handlePointerMoveCore(e.clientX, e.clientY);
    };
    const onWinUp = () => {
      draggingRef.current.active = false;
      setSnapGuides({ v: false, h: false });
    };
    window.addEventListener("pointermove", onWinMove);
    window.addEventListener("pointerup", onWinUp);
    window.addEventListener("pointercancel", onWinUp);
    return () => {
      window.removeEventListener("pointermove", onWinMove);
      window.removeEventListener("pointerup", onWinUp);
      window.removeEventListener("pointercancel", onWinUp);
    };
  }, [handlePointerMoveCore]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    handlePointerMoveCore(e.clientX, e.clientY);
  };

  const handleCanvasPointerUp = () => {
    draggingRef.current.active = false;
  };

  const commitPencilText = () => {
    if (!pencilDraft || !pencilDraft.text.trim()) {
      setPencilDraft(null);
      return;
    }
    const newLayer: LayerState = {
      id: `txt-${generateId().slice(0, 8)}`,
      name: pencilDraft.text.slice(0, 16),
      type: "free-text",
      visible: true,
      locked: false,
      opacity: 100,
      text: pencilDraft.text.trim(),
      fontSize: pencilDraft.size,
      color: pencilDraft.color,
      bgStyle: pencilDraft.bg,
      x: pencilDraft.x,
      y: pencilDraft.y,
    };
    updateState((p) => ({ ...p, layers: [...p.layers, newLayer] }));
    setPencilDraft(null);
    showToast("ফ্রি-টেক্সট যুক্ত হয়েছে!");
  };

  const activeTabMeta = LEFT_TABS.find((t) => t.id === activeTab) ?? LEFT_TABS[0];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#edf1f3] text-[#162a33] dark:bg-[#0b1318] dark:text-slate-100">
      {/* ==================== SLEEK TOP STUDIO HEADER ==================== */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white px-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#111c22]">
        {/* Left: Back + Project Title + Live Save Status */}
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/templates"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-[#2A9D8F] hover:text-[#2A9D8F] dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            title="টেমপ্লেট গ্যালারি"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <input
              type="text"
              value={state.name}
              onChange={(e) => setState((p) => ({ ...p, name: e.target.value }))}
              className="w-36 truncate rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-extrabold text-[#264653] outline-none transition hover:border-slate-200 focus:border-[#2A9D8F] sm:w-48 dark:text-white"
            />
            <div className="flex items-center gap-1.5 px-1.5 text-[10px] font-medium text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2A9D8F]" />
              <span>{savedTime ? `সেভ হয়েছে ${savedTime}` : "অটো-সেভ চালু"}</span>
            </div>
          </div>
        </div>

        {/* Center: Clean Wide News URL Fetcher */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchNewsUrl(urlInput);
          }}
          className="hidden max-w-lg flex-1 items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50/90 p-1 pl-3 transition focus-within:border-[#2A9D8F] focus-within:bg-white md:flex dark:border-white/10 dark:bg-[#0b1318] dark:focus-within:bg-[#0f1a20]"
        >
          <Link2 className="h-4 w-4 shrink-0 text-[#2A9D8F]" />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="যেকোনো নিউজ লিংক পেস্ট করে Enter চাপুন..."
            className="w-full bg-transparent py-1 text-xs text-[#162a33] outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="submit"
            disabled={fetchingUrl}
            className="flex shrink-0 items-center gap-1 rounded-xl bg-[#264653] px-3.5 py-1.5 text-xs font-bold text-[#E9C46A] transition hover:bg-[#1e3843] disabled:opacity-60"
          >
            {fetchingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "লোড করুন"}
          </button>
        </form>

        {/* Right: Actions & Primary Download CTA */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleApplyBrandKit}
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-[#2A9D8F]/30 bg-[#2A9D8F]/10 px-3 text-xs font-bold text-[#2A9D8F] transition hover:bg-[#2A9D8F]/20 xl:inline-flex"
            title="ব্র্যান্ড কিট প্রয়োগ করুন"
          >
            <Palette className="h-3.5 w-3.5" />
            ব্র্যান্ড কিট
          </button>

          <Link
            href="/my-work"
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <FolderKanban className="h-3.5 w-3.5" />
            আমার কাজ
          </Link>

          <button
            type="button"
            onClick={toggleDark}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-[#E9C46A] dark:hover:bg-white/10"
            title="থিম পরিবর্তন"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setDownloadMenuOpen((v) => !v)}
              className="relative z-40 flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-4 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
            >
              <Download className="h-3.5 w-3.5" />
              <span>ডাউনলোড</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${downloadMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {downloadMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setDownloadMenuOpen(false)}
                />
                <div className="absolute right-0 top-11 z-40 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/15 dark:bg-[#13262f]">
                  <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    ফরম্যাট বেছে নিন ({template.width}×{template.height})
                  </p>
                  {([
                    { id: "png", label: "PNG", desc: "হাই কোয়ালিটি (HD)" },
                    { id: "jpeg", label: "JPEG", desc: "ছোট ফাইল সাইজ" },
                    { id: "webp", label: "WebP", desc: "ওয়েব অপ্টিমাইজড" },
                    { id: "svg", label: "SVG", desc: "ভেক্টর ফরম্যাট" },
                  ] as { id: ExportFormat; label: string; desc: string }[]).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleDownload(item.id)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-[#2A9D8F]/12"
                    >
                      <div>
                        <span className="block text-xs font-extrabold text-[#264653] dark:text-white">
                          {item.label}
                        </span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </span>
                      </div>
                      <Download className="h-3.5 w-3.5 text-[#2A9D8F]" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ==================== MAIN STUDIO WORKSPACE ==================== */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Left Navigation Rail */}
        <aside className="flex shrink-0 items-center justify-around border-b border-slate-200 bg-white px-1.5 py-1.5 lg:w-[74px] lg:flex-col lg:justify-start lg:gap-1.5 lg:border-b-0 lg:border-r lg:py-3 dark:border-white/10 dark:bg-[#0e181e]">
          {LEFT_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`group relative flex flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition lg:w-14 lg:py-2.5 ${
                  active
                    ? "bg-[#264653] text-[#E9C46A] shadow-sm dark:bg-[#2A9D8F] dark:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-[#264653] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Inspector Drawer (Right Side on Desktop) */}
        <section className="order-3 flex max-h-[42vh] w-full shrink-0 flex-col border-t border-slate-200 bg-[#f8fafb] lg:order-3 lg:max-h-none lg:w-[340px] lg:border-t-0 lg:border-l dark:border-white/10 dark:bg-[#111c22]">
          <div className="relative flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <activeTabMeta.icon className="h-4 w-4 text-[#2A9D8F]" />
              <h2 className="text-sm font-extrabold text-[#264653] dark:text-white">
                {activeTabMeta.label} সেটিংস
              </h2>
            </div>

            {/* Clickable Custom Canvas Size Button */}
            <button
              type="button"
              onClick={() => setSizePopoverOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2A9D8F]/35 bg-[#2A9D8F]/10 px-2 py-0.5 text-[11px] font-bold text-[#2A9D8F] transition hover:bg-[#2A9D8F]/20"
              title="টেমপ্লেট সাইজ কাস্টমাইজ করুন"
            >
              <span>
                {effectiveTemplate.width}×{effectiveTemplate.height}
              </span>
              <ChevronDown className="h-3 w-3" />
            </button>

            {sizePopoverOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setSizePopoverOpen(false)}
                />
                <div className="absolute right-3 top-12 z-40 w-72 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl dark:border-white/15 dark:bg-[#13262f]">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#264653] dark:text-[#E9C46A]">
                      কাস্টম টেমপ্লেট সাইজ (px)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        updateState((p) => ({ ...p, customWidth: undefined, customHeight: undefined }));
                        showToast("ডিফল্ট সাইজে ফিরে গেছে!");
                      }}
                      className="text-[10px] font-bold text-[#E76F51] hover:underline"
                    >
                      ডিফল্ট
                    </button>
                  </div>

                  <div className="mb-3 grid grid-cols-2 gap-2">
                    <label className="text-[11px] font-bold text-slate-500">
                      প্রস্থ (Width)
                      <input
                        type="number"
                        min={400}
                        max={3000}
                        value={effectiveTemplate.width}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (v >= 400 && v <= 3000) {
                            updateState((p) => ({ ...p, customWidth: v }));
                          }
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#264653] dark:border-white/15 dark:bg-[#0d1b21] dark:text-white"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-slate-500">
                      উচ্চতা (Height)
                      <input
                        type="number"
                        min={400}
                        max={3000}
                        value={effectiveTemplate.height}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (v >= 400 && v <= 3000) {
                            updateState((p) => ({ ...p, customHeight: v }));
                          }
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#264653] dark:border-white/15 dark:bg-[#0d1b21] dark:text-white"
                      />
                    </label>
                  </div>

                  <p className="mb-1.5 text-[10px] font-bold text-slate-400">প্ল্যাটফর্ম ফরম্যাট বেছে নিন</p>
                  <div className="mb-2 flex flex-wrap gap-1">
                    {PLATFORM_TABS.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setSizePlatformTab(pt.id)}
                        className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                          sizePlatformTab === pt.id
                            ? "bg-[#264653] text-[#E9C46A]"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300"
                        }`}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto pr-0.5">
                    {PLATFORM_SIZE_PRESETS.filter((p) => p.platform === sizePlatformTab).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          updateState((p) => ({ ...p, customWidth: preset.width, customHeight: preset.height }));
                          setSizePopoverOpen(false);
                          showToast(`${preset.label}: ${preset.width}×${preset.height} px`);
                        }}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] font-bold text-[#264653] transition hover:border-[#2A9D8F] hover:bg-[#2A9D8F]/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                      >
                        <span>{preset.label}</span>
                        <span className="font-mono text-[10px] font-normal text-slate-500">
                          {preset.width}×{preset.height} ({preset.ratio})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <EditorPanels
              activeTab={activeTab}
              state={state}
              template={effectiveTemplate}
              customFonts={customFonts}
              onFontsChanged={setCustomFonts}
              updateState={updateState}
              onSwitchTemplate={handleSwitchTemplate}
              onOpenCropper={(src, target, aspect) =>
                setCropper({ open: true, src, target, aspect })
              }
              exportFormat={exportFormat}
              setExportFormat={setExportFormat}
              exportQuality={exportQuality}
              setExportQuality={setExportQuality}
              onDownload={() => handleDownload()}
              license={license}
              onOpenLicense={() => setLicenseOpen(true)}
              onEnablePencil={() => {
                setPencilMode(true);
                showToast("ক্যানভাসের যেকোনো জায়গায় ক্লিক করে টেক্সট বসান।");
              }}
            />
          </div>
        </section>

        {/* Clean Distraction-Free Canvas Stage */}
        <main className="relative order-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Interactive Canvas Area */}
          <div
            ref={stageRef}
            onWheel={(e) => {
              if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
                const delta = e.deltaY > 0 ? -0.05 : 0.05;
                setZoom((z) => Math.max(0.15, Math.min(2, Number((z + delta).toFixed(2)))));
              }
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file && file.type.startsWith("image/")) {
                const reader = new FileReader();
                reader.onload = () => {
                  updateState((p) => ({
                    ...p,
                    mainImage: String(reader.result),
                    mainImageZoom: 100,
                    mainImageX: 0,
                    mainImageY: 0,
                  }));
                  showToast("ড্র্যাগ-অ্যান্ড-ড্রপ ছবি যুক্ত হয়েছে!");
                };
                reader.readAsDataURL(file);
              }
            }}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            className={`relative flex flex-1 select-none touch-none items-center justify-center overflow-hidden bg-[#e5ebee] bg-[radial-gradient(#2646531a_1px,transparent_1px)] [background-size:20px_20px] dark:bg-[#091014] dark:bg-[radial-gradient(#ffffff12_1px,transparent_1px)] ${
              pencilMode
                ? "cursor-crosshair"
                : panMode || spacePressed
                ? "cursor-grab active:cursor-grabbing"
                : "cursor-move"
            }`}
          >
            {/* Top-Center Floating Quick Tools Pill */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/90 px-2 py-1.5 text-xs shadow-md backdrop-blur-md dark:border-white/10 dark:bg-[#111c22]/90"
            >
              <button
                type="button"
                onClick={handleUndo}
                disabled={past.length === 0}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-white/10"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={future.length === 0}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-white/10"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/15" />

              <div className="flex items-center gap-0.5 rounded-xl bg-slate-100 p-0.5 dark:bg-white/10">
                <Move className="mx-1 h-3 w-3 text-slate-400" />
                {([
                  { id: "mainImage", label: "ছবি" },
                  { id: "headline", label: "শিরোনাম" },
                  { id: "speaker", label: "নাম" },
                  { id: "badge", label: "ব্যাজ" },
                  { id: "logo", label: "লোগো" },
                  { id: "footer", label: "ফুটার" },
                ] as { id: string; label: string }[])
                  .filter((t) => objectBoxes.some((b) => b.id === t.id))
                  .map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedObjectId(t.id);
                      setPanMode(false);
                      setPencilMode(false);
                    }}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                      !panMode && !pencilMode && selectedObjectId === t.id
                        ? "bg-[#264653] text-[#E9C46A] shadow-xs dark:bg-[#2A9D8F] dark:text-white"
                        : "text-slate-600 hover:text-[#264653] dark:text-slate-300"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/15" />

              <button
                type="button"
                onClick={() => {
                  setPencilMode((v) => !v);
                  setPanMode(false);
                }}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  pencilMode
                    ? "bg-[#E76F51] text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                }`}
                title="ফ্রি টেক্সট বসান"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">পেন্সিল</span>
              </button>

              <button
                type="button"
                onClick={handleClipboardButton}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                title="ছবি পেস্ট (Ctrl+V)"
              >
                <ClipboardPaste className="h-3.5 w-3.5 text-[#2A9D8F]" />
                <span className="hidden sm:inline">পেস্ট</span>
              </button>
            </div>

            {/* Canvas Card Artwork + Interactive Object Resize Overlay */}
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="relative rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.35)] ring-1 ring-black/15 transition-transform duration-75"
            >
              <canvas
                ref={canvasRef}
                width={effectiveTemplate.width}
                height={effectiveTemplate.height}
                className="block rounded-xl"
              />

              {/* Canva-style Snap-to-Center Alignment Guide Lines */}
              {snapGuides.v && (
                <div
                  style={{ width: Math.max(2, Math.round(2 / zoom)) }}
                  className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-40 -translate-x-1/2 bg-[#E9C46A] shadow-[0_0_8px_#E9C46A]"
                />
              )}
              {snapGuides.h && (
                <div
                  style={{ height: Math.max(2, Math.round(2 / zoom)) }}
                  className="pointer-events-none absolute left-0 right-0 top-1/2 z-40 -translate-y-1/2 bg-[#E9C46A] shadow-[0_0_8px_#E9C46A]"
                />
              )}

              {/* Direct Mouse Drag & 4-Corner Resize Handles for Every Object */}
              {!pencilMode && !panMode && !spacePressed && (
                <div className="pointer-events-none absolute inset-0">
                  {objectBoxes.map((box) => {
                    const isSelected = selectedObjectId === box.id;
                    const isBgLayer = box.kind === "mainImage" || box.kind === "secondImage";
                    const handleSize = Math.max(18, Math.round(16 / zoom));
                    const borderW = Math.max(2, Math.round(3 / zoom));
                    const zClass = isBgLayer
                      ? isSelected
                        ? "z-10"
                        : "z-0"
                      : isSelected
                      ? "z-30"
                      : "z-20";
                    return (
                      <div
                        key={box.id}
                        onPointerDown={(e) => startObjectDrag(e, box, "move")}
                        style={{
                          left: box.x,
                          top: box.y,
                          width: box.width,
                          height: box.height,
                          borderWidth: isSelected ? borderW : 0,
                        }}
                        className={`pointer-events-auto absolute select-none touch-none cursor-move rounded-md transition-colors ${zClass} ${
                          isSelected
                            ? "border-[#2A9D8F] bg-[#2A9D8F]/8"
                            : "hover:outline hover:outline-2 hover:outline-dashed hover:outline-[#E9C46A]"
                        }`}
                      >
                        {isSelected && (
                          <>
                            {/* Floating Label Badge + Photo/Frame Switcher */}
                            <div
                              onPointerDown={(e) => e.stopPropagation()}
                              style={{
                                transform: `scale(${1 / zoom})`,
                                transformOrigin: "bottom left",
                              }}
                              className="absolute -top-8 left-0 flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#264653] px-2 py-0.5 text-[11px] font-bold text-[#E9C46A] shadow-md"
                            >
                              <span>{box.label}</span>
                              {box.kind === "mainImage" && (
                                <div className="ml-1 flex rounded bg-black/30 p-0.5 text-[10px]">
                                  <button
                                    type="button"
                                    onClick={() => setImageDragMode("photo")}
                                    className={`rounded px-1.5 py-0.5 ${
                                      imageDragMode === "photo"
                                        ? "bg-[#2A9D8F] text-white"
                                        : "text-white/70 hover:text-white"
                                    }`}
                                  >
                                    ভেতরের ছবি
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setImageDragMode("frame")}
                                    className={`rounded px-1.5 py-0.5 ${
                                      imageDragMode === "frame"
                                        ? "bg-[#E9C46A] text-[#162a33]"
                                        : "text-white/70 hover:text-white"
                                    }`}
                                  >
                                    ফ্রেম
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* 4 Corner Resize Handles */}
                            {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                              <div
                                key={corner}
                                onPointerDown={(e) => startObjectDrag(e, box, "resize", corner)}
                                style={{
                                  width: handleSize,
                                  height: handleSize,
                                  borderWidth: Math.max(2, Math.round(2 / zoom)),
                                  ...(corner === "nw"
                                    ? { top: -handleSize / 2, left: -handleSize / 2, cursor: "nwse-resize" }
                                    : corner === "ne"
                                    ? { top: -handleSize / 2, right: -handleSize / 2, cursor: "nesw-resize" }
                                    : corner === "sw"
                                    ? { bottom: -handleSize / 2, left: -handleSize / 2, cursor: "nesw-resize" }
                                    : { bottom: -handleSize / 2, right: -handleSize / 2, cursor: "nwse-resize" }),
                                }}
                                className="absolute rounded-full border-[#2A9D8F] bg-white shadow-md transition-transform hover:scale-125"
                              />
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom-Center Floating Zoom & Pan Glass Dock */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/90 px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-[#111c22]/90"
            >
              <button
                type="button"
                onClick={() => {
                  setPanMode((v) => !v);
                  setPencilMode(false);
                }}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  panMode || spacePressed
                    ? "bg-[#264653] text-[#E9C46A]"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                }`}
                title="ক্যানভাস সরান (Space + Drag)"
              >
                <Hand className="h-3.5 w-3.5" />
                <span>প্যান</span>
              </button>

              <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/15" />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.15, Number((z - 0.1).toFixed(2))))}
                className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={fitToScreen}
                className="min-w-[48px] rounded-lg bg-slate-100 px-2 py-0.5 text-center text-[11px] font-bold text-[#264653] dark:bg-white/10 dark:text-[#E9C46A]"
                title="ফিট টু স্ক্রিন"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))))}
                className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/15" />

              <button
                type="button"
                onClick={() => setShortcutsOpen(true)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                title="কিবোর্ড শর্টকাট"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Pencil Free-Text Popover */}
            {pencilDraft && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute bottom-6 left-1/2 z-30 w-80 -translate-x-1/2 rounded-2xl border border-[#2A9D8F]/35 bg-white p-4 shadow-2xl dark:bg-[#13262f]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#264653] dark:text-[#E9C46A]">
                    ফ্রি টেক্সট বসান
                  </span>
                  <button type="button" onClick={() => setPencilDraft(null)}>
                    <X className="h-4 w-4 text-slate-400" />
                  </button>
                </div>
                <input
                  type="text"
                  autoFocus
                  value={pencilDraft.text}
                  onChange={(e) => setPencilDraft({ ...pencilDraft, text: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && commitPencilText()}
                  placeholder="টেক্সট লিখুন..."
                  className="mb-2.5 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
                />
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex gap-1">
                    {([28, 44, 64] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setPencilDraft({ ...pencilDraft, size: s })}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          pencilDraft.size === s ? "bg-[#264653] text-[#E9C46A]" : "bg-slate-100 dark:bg-white/10"
                        }`}
                      >
                        {s === 28 ? "ছোট" : s === 44 ? "মাঝারি" : "বড়"}
                      </button>
                    ))}
                  </div>
                  <input
                    type="color"
                    value={pencilDraft.color}
                    onChange={(e) => setPencilDraft({ ...pencilDraft, color: e.target.value })}
                    className="h-6 w-7 cursor-pointer rounded"
                  />
                </div>
                <div className="mb-3 flex gap-1">
                  {(["none", "dark", "gold", "teal", "coral"] as const).map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setPencilDraft({ ...pencilDraft, bg })}
                      className={`flex-1 rounded py-1 text-[10px] font-bold ${
                        pencilDraft.bg === bg ? "bg-[#2A9D8F] text-white" : "bg-slate-100 dark:bg-white/10"
                      }`}
                    >
                      {bg === "none" ? "খালি" : bg === "dark" ? "কালো" : bg === "gold" ? "হলুদ" : bg === "teal" ? "টিল" : "লাল"}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={commitPencilText}
                  className="w-full rounded-xl bg-[#2A9D8F] py-2 text-xs font-bold text-white"
                >
                  ক্যানভাসে যুক্ত করুন
                </button>
              </div>
            )}

            {/* Toast Notification (Top-Right, never overlaps bottom zoom dock) */}
            {toast && (
              <div className="pointer-events-none absolute right-4 top-16 z-30 rounded-xl bg-[#264653] px-4 py-2 text-xs font-bold text-[#E9C46A] shadow-lg ring-1 ring-[#E9C46A]/30">
                {toast}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <LicenseModal
        open={licenseOpen}
        onClose={() => setLicenseOpen(false)}
        onActivated={(lic) => setLicense(lic)}
      />

      <ImageCropperModal
        open={cropper.open}
        imageSrc={cropper.src}
        defaultAspect={cropper.aspect}
        title={
          cropper.target === "logo"
            ? "লোগো ক্রপ করুন"
            : cropper.target === "second"
            ? "২য় ছবি ক্রপ করুন"
            : "মূল ছবি ক্রপ করুন"
        }
        onClose={() => setCropper((c) => ({ ...c, open: false }))}
        onApply={(croppedUrl) => {
          if (cropper.target === "logo") {
            updateState((p) => ({ ...p, logoImage: croppedUrl }));
          } else if (cropper.target === "second") {
            updateState((p) => ({ ...p, secondImage: croppedUrl }));
          } else {
            updateState((p) => ({ ...p, mainImage: croppedUrl, mainImageZoom: 100, mainImageX: 0, mainImageY: 0 }));
          }
          showToast("ক্রপ করা ছবি যুক্ত হয়েছে!");
        }}
      />

      {shortcutsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl dark:bg-[#13262f]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#264653] dark:text-[#E9C46A]">কিবোর্ড শর্টকাট</h3>
              <button type="button" onClick={() => setShortcutsOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-2 text-xs">
              {[
                ["Ctrl + Z", "Undo (আগের ধাপে ফিরুন)"],
                ["Ctrl + Y", "Redo (পরের ধাপে যান)"],
                ["Ctrl + S", "প্রজেক্ট সেভ করুন"],
                ["Ctrl + V", "ক্লিপবোর্ড থেকে ছবি পেস্ট"],
                ["Space + Drag", "ক্যানভাস প্যান / সরান"],
                ["Mouse Wheel", "জুম ইন / জুম আউট"],
              ].map(([k, desc]) => (
                <li key={k} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-white/5">
                  <kbd className="rounded bg-[#264653] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E9C46A]">
                    {k}
                  </kbd>
                  <span>{desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
