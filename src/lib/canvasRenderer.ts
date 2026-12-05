import { getFontCssSpec } from "@/lib/fonts";
import type { LayerState, LogoBadge, LogoShape, PhotoCardState, TemplateDefinition } from "@/types/photocard";

const imageCache = new Map<string, HTMLImageElement>();

let activeRecordedBoxes: CanvasObjectBox[] = [];

function recordBox(box: CanvasObjectBox) {
  if (box.width <= 4 || box.height <= 4) return;
  const idx = activeRecordedBoxes.findIndex((b) => b.id === box.id);
  if (idx >= 0) activeRecordedBoxes[idx] = box;
  else activeRecordedBoxes.push(box);
}

let activeRenderTransforms = {
  imageFrameX: 0,
  imageFrameY: 0,
  imageFrameScale: 100,
  badgeX: 0,
  badgeY: 0,
  badgeScale: 100,
  footerX: 0,
  footerY: 0,
  footerScale: 100,
  imgBrightness: 100,
  imgContrast: 100,
  imgSaturate: 100,
  imgBlur: 0,
};

export function loadImageCached(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  zoomPct: number,
  offsetX: number,
  offsetY: number,
  options?: {
    radius?: number;
    effect?: PhotoCardState["portraitEffect"];
    rimColor?: string;
    borderColor?: string;
    borderWidth?: number;
    placeholderBg?: string;
    placeholderAccent?: string;
    placeholderLabel?: string;
    skipFrameTransform?: boolean;
    recordId?: "mainImage" | "secondImage";
    recordLabel?: string;
  }
) {
  if (!options?.skipFrameTransform) {
    const sc = activeRenderTransforms.imageFrameScale / 100;
    const nw = w * sc;
    const nh = h * sc;
    x = x + (w - nw) / 2 + activeRenderTransforms.imageFrameX;
    y = y + (h - nh) / 2 + activeRenderTransforms.imageFrameY;
    w = nw;
    h = nh;
  }
  if (!options?.skipFrameTransform || options?.recordId) {
    recordBox({
      id: options?.recordId ?? "mainImage",
      label: options?.recordLabel ?? "ছবির ফ্রেম",
      kind: options?.recordId ?? "mainImage",
      x,
      y,
      width: w,
      height: h,
    });
  }
  ctx.save();
  if (options?.radius) {
    drawRoundedRect(ctx, x, y, w, h, options.radius);
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (zoomPct / 100);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = x + (w - drawW) / 2 + offsetX;
    const dy = y + (h - drawH) / 2 + offsetY;

    const baseFilters: string[] = [];
    if (activeRenderTransforms.imgBrightness !== 100) {
      baseFilters.push(`brightness(${activeRenderTransforms.imgBrightness}%)`);
    }
    if (activeRenderTransforms.imgContrast !== 100) {
      baseFilters.push(`contrast(${activeRenderTransforms.imgContrast}%)`);
    }
    if (activeRenderTransforms.imgSaturate !== 100) {
      baseFilters.push(`saturate(${activeRenderTransforms.imgSaturate}%)`);
    }
    if (activeRenderTransforms.imgBlur > 0) {
      baseFilters.push(`blur(${activeRenderTransforms.imgBlur}px)`);
    }

    if (options?.effect === "bw") {
      baseFilters.push("grayscale(100%)", "contrast(1.12)");
    } else if (options?.effect === "duotone") {
      baseFilters.push("grayscale(100%)", "contrast(1.15)", "brightness(0.95)");
    } else if (options?.effect === "neon-rim") {
      baseFilters.push("contrast(1.08)", "saturate(1.15)");
    }

    ctx.filter = baseFilters.length > 0 ? baseFilters.join(" ") : "none";

    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.filter = "none";

    if (options?.effect === "duotone") {
      ctx.globalCompositeOperation = "color";
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, "#264653");
      grad.addColorStop(1, options.rimColor || "#2A9D8F");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.globalCompositeOperation = "source-over";
    }
  } else {
    // Rich editorial placeholder illustration when user hasn't uploaded an image yet
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, options?.placeholderBg || "#1e3a46");
    grad.addColorStop(1, "#12242c");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Subtle diagonal stripes
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = Math.max(2, w * 0.004);
    for (let i = -h; i < w + h; i += w * 0.08) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i - h, y + h);
      ctx.stroke();
    }

    // Soft glowing orb
    const orb = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.45,
      10,
      x + w * 0.5,
      y + h * 0.45,
      Math.max(w, h) * 0.48
    );
    orb.addColorStop(0, `${options?.placeholderAccent || "#2A9D8F"}44`);
    orb.addColorStop(1, "transparent");
    ctx.fillStyle = orb;
    ctx.fillRect(x, y, w, h);

    // Minimal mountain/photo glyph
    const cx = x + w / 2;
    const cy = y + h / 2;
    const iconSize = Math.min(w, h) * 0.14;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = Math.max(3, iconSize * 0.05);
    drawRoundedRect(ctx, cx - iconSize, cy - iconSize * 0.72, iconSize * 2, iconSize * 1.44, iconSize * 0.16);
    ctx.stroke();

    ctx.fillStyle = options?.placeholderAccent || "#E9C46A";
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx - iconSize * 0.42, cy - iconSize * 0.24, iconSize * 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - iconSize * 0.8, cy + iconSize * 0.52);
    ctx.lineTo(cx - iconSize * 0.15, cy - iconSize * 0.02);
    ctx.lineTo(cx + iconSize * 0.25, cy + iconSize * 0.3);
    ctx.lineTo(cx + iconSize * 0.52, cy + iconSize * 0.08);
    ctx.lineTo(cx + iconSize * 0.82, cy + iconSize * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    if (options?.placeholderLabel) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = `600 ${Math.round(Math.min(w, h) * 0.036)}px "Hind Siliguri", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(options.placeholderLabel, cx, cy + iconSize * 0.9);
    }
  }

  ctx.restore();

  if (options?.borderColor && options?.borderWidth) {
    ctx.save();
    if (options.radius) {
      drawRoundedRect(ctx, x, y, w, h, options.radius);
    } else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
    }
    ctx.strokeStyle = options.borderColor;
    ctx.lineWidth = options.borderWidth;
    ctx.stroke();
    ctx.restore();
  }

  if (options?.effect === "neon-rim") {
    ctx.save();
    if (options.radius) {
      drawRoundedRect(ctx, x + 3, y + 3, w - 6, h - 6, options.radius);
    } else {
      ctx.beginPath();
      ctx.rect(x + 3, y + 3, w - 6, h - 6);
    }
    ctx.strokeStyle = options.rimColor || "#E9C46A";
    ctx.lineWidth = Math.max(6, w * 0.012);
    ctx.shadowColor = options.rimColor || "#E9C46A";
    ctx.shadowBlur = 24;
    ctx.stroke();
    ctx.restore();
  }
}

interface WordToken {
  text: string;
  index: number;
  highlighted: boolean;
}

function drawHighlightedTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  highlightedSet: Set<number>,
  box: { x: number; y: number; maxWidth: number; maxHeight: number },
  style: {
    fontFamily: string;
    baseFontSize: number;
    fontSizePct: number;
    lineSpacingPct: number;
    lineMode: PhotoCardState["lineMode"];
    alignH: PhotoCardState["alignH"];
    alignV: PhotoCardState["alignV"];
    textColor: string;
    highlightColor: string;
    shadow: boolean;
    offsetX: number;
    offsetY: number;
    skipRecord?: boolean;
  }
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return box.y;

  const fontSpec = getFontCssSpec(style.fontFamily);
  let fontSize = Math.max(14, Math.round(style.baseFontSize * (style.fontSizePct / 100)));

  const tokens: WordToken[] = words.map((w, idx) => ({
    text: w,
    index: idx,
    highlighted: highlightedSet.has(idx),
  }));

  const buildLines = (size: number): WordToken[][] => {
    ctx.font = `${fontSpec.italic ? "italic " : ""}${fontSpec.weight} ${size}px ${fontSpec.family}`;
    if (style.lineMode === "one") {
      return [tokens];
    }
    if (style.lineMode === "two") {
      const mid = Math.ceil(tokens.length / 2);
      return [tokens.slice(0, mid), tokens.slice(mid)].filter((l) => l.length > 0);
    }
    const lines: WordToken[][] = [];
    let currentLine: WordToken[] = [];
    for (const token of tokens) {
      const testLine = [...currentLine, token].map((t) => t.text).join(" ");
      if (ctx.measureText(testLine).width > box.maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = [token];
      } else {
        currentLine.push(token);
      }
    }
    if (currentLine.length > 0) lines.push(currentLine);
    return lines;
  };

  let lines = buildLines(fontSize);

  // Auto-shrink gently if text overflows box height or width
  for (let guard = 0; guard < 24; guard++) {
    const lineH = fontSize * (style.lineSpacingPct / 100);
    const totalH = lines.length * lineH;
    ctx.font = `${fontSpec.italic ? "italic " : ""}${fontSpec.weight} ${fontSize}px ${fontSpec.family}`;
    const widest = Math.max(
      ...lines.map((l) => ctx.measureText(l.map((t) => t.text).join(" ")).width)
    );
    if ((totalH <= box.maxHeight && widest <= box.maxWidth * 1.02) || fontSize <= 14) {
      break;
    }
    fontSize = Math.max(14, Math.round(fontSize * 0.91));
    lines = buildLines(fontSize);
  }

  const lineH = fontSize * (style.lineSpacingPct / 100);
  const totalH = lines.length * lineH;

  let startY = box.y;
  if (style.alignV === "middle") {
    startY = box.y + (box.maxHeight - totalH) / 2;
  } else if (style.alignV === "bottom") {
    startY = box.y + box.maxHeight - totalH;
  }
  startY += style.offsetY;

  ctx.save();
  ctx.font = `${fontSpec.italic ? "italic " : ""}${fontSpec.weight} ${fontSize}px ${fontSpec.family}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  if (style.shadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = Math.max(8, fontSize * 0.22);
    ctx.shadowOffsetY = Math.max(2, fontSize * 0.06);
  }

  const spaceW = ctx.measureText(" ").width;
  let minDrawX = Infinity;
  let maxDrawX = -Infinity;

  lines.forEach((line, lineIdx) => {
    const lineWidths = line.map((t) => ctx.measureText(t.text).width);
    const totalLineW =
      lineWidths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, line.length - 1);

    let cursorX = box.x + style.offsetX;
    if (style.alignH === "center") {
      cursorX = box.x + (box.maxWidth - totalLineW) / 2 + style.offsetX;
    } else if (style.alignH === "right") {
      cursorX = box.x + box.maxWidth - totalLineW + style.offsetX;
    }

    minDrawX = Math.min(minDrawX, cursorX);
    maxDrawX = Math.max(maxDrawX, cursorX + totalLineW);

    const y = startY + lineIdx * lineH;
    line.forEach((token, idx) => {
      ctx.fillStyle = token.highlighted ? style.highlightColor : style.textColor;
      ctx.fillText(token.text, cursorX, y);
      cursorX += lineWidths[idx] + spaceW;
    });
  });

  if (!style.skipRecord && Number.isFinite(minDrawX) && Number.isFinite(maxDrawX)) {
    const padBox = Math.max(10, Math.round(fontSize * 0.24));
    recordBox({
      id: "headline",
      label: "মূল শিরোনাম",
      kind: "headline",
      x: minDrawX - padBox,
      y: startY - padBox * 0.85,
      width: Math.max(40, maxDrawX - minDrawX + padBox * 2),
      height: Math.max(30, totalH + padBox * 1.45),
    });
  }

  ctx.restore();
  return startY + totalH;
}

function drawBadgePill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  bgColor: string,
  textColor: string,
  scale: number,
  align: "left" | "center" | "right" = "left",
  recordAs: "badge" | "footer" = "badge"
) {
  if (!text.trim()) return;
  const isFooter = recordAs === "footer";
  const bScale = scale * ((isFooter ? activeRenderTransforms.footerScale : activeRenderTransforms.badgeScale) / 100);
  x += isFooter ? activeRenderTransforms.footerX : activeRenderTransforms.badgeX;
  y += isFooter ? activeRenderTransforms.footerY : activeRenderTransforms.badgeY;
  ctx.save();
  const fontSize = Math.round(28 * bScale);
  ctx.font = `700 ${fontSize}px "Hind Siliguri", sans-serif`;
  const textW = ctx.measureText(text).width;
  const padX = Math.round(24 * bScale);
  const padY = Math.round(11 * bScale);
  const w = textW + padX * 2;
  const h = fontSize + padY * 2;

  let drawX = x;
  if (align === "center") drawX = x - w / 2;
  if (align === "right") drawX = x - w;

  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 12 * bScale;
  ctx.shadowOffsetY = 4 * bScale;

  drawRoundedRect(ctx, drawX, y, w, h, 10 * bScale);
  ctx.fillStyle = bgColor;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.fillStyle = textColor;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(text, drawX + padX, y + h / 2 + 1);
  ctx.restore();
  recordBox({
    id: isFooter ? "footer" : "badge",
    label: isFooter ? "ফুটার ফ্রেম" : "ক্যাটাগরি ব্যাজ",
    kind: isFooter ? "footer" : "badge",
    x: drawX,
    y,
    width: w,
    height: h,
  });
}

function drawLogoOrWatermark(
  ctx: CanvasRenderingContext2D,
  state: PhotoCardState,
  logoImg: HTMLImageElement | null,
  x: number,
  y: number,
  scale: number,
  accentColor: string
) {
  const sizeFactor = state.logoSize / 100;
  const baseH = Math.round(78 * scale * sizeFactor);
  const drawX = x + state.logoX;
  const drawY = y + state.logoY;

  if (logoImg && logoImg.naturalWidth > 0) {
    ctx.save();
    const aspect = logoImg.naturalWidth / logoImg.naturalHeight;
    let w = baseH * aspect;
    let h = baseH;
    const shape: LogoShape = state.logoShape;

    if (shape === "square" || shape === "circle") {
      w = baseH;
      h = baseH;
    } else if (shape === "pill") {
      w = Math.max(baseH * 1.8, baseH * aspect);
    }

    const pad = state.logoBadge === "none" ? 0 : Math.round(12 * scale);
    const boxW = w + pad * 2;
    const boxH = h + pad * 2;

    const radius =
      shape === "circle"
        ? Math.min(boxW, boxH) / 2
        : shape === "pill"
        ? boxH / 2
        : shape === "rounded"
        ? 16 * scale
        : 0;

    // Badge background
    const badge: LogoBadge = state.logoBadge;
    if (badge !== "none") {
      drawRoundedRect(ctx, drawX - boxW, drawY, boxW, boxH, radius);
      if (badge === "white") ctx.fillStyle = "rgba(255,255,255,0.95)";
      else if (badge === "glass") ctx.fillStyle = "rgba(255,255,255,0.18)";
      else ctx.fillStyle = accentColor;
      ctx.fill();
      if (badge === "glass") {
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = 2 * scale;
        ctx.stroke();
      }
    }

    ctx.beginPath();
    if (shape === "circle") {
      ctx.arc(drawX - boxW / 2, drawY + boxH / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    } else if (shape === "rounded" || shape === "pill") {
      drawRoundedRect(ctx, drawX - boxW + pad, drawY + pad, w, h, Math.max(0, radius - pad * 0.4));
    } else {
      ctx.rect(drawX - boxW + pad, drawY + pad, w, h);
    }
    ctx.clip();

    if (shape === "square" || shape === "circle") {
      const sc = Math.max(w / logoImg.naturalWidth, h / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * sc;
      const dh = logoImg.naturalHeight * sc;
      ctx.drawImage(
        logoImg,
        drawX - boxW + pad + (w - dw) / 2,
        drawY + pad + (h - dh) / 2,
        dw,
        dh
      );
    } else {
      ctx.drawImage(logoImg, drawX - boxW + pad, drawY + pad, w, h);
    }
    ctx.restore();
    recordBox({
      id: "logo",
      label: "লোগো",
      kind: "logo",
      x: drawX - boxW,
      y: drawY,
      width: boxW,
      height: boxH,
    });
    return;
  }

  if (!state.showDefaultWatermark) return;

  // Built-in Photo Card brand pill watermark
  ctx.save();
  const label = state.portalName?.trim() || "Photo Card";
  const fontSize = Math.round(28 * scale * sizeFactor);
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "Outfit", sans-serif`;
  const textW = ctx.measureText(label).width;
  const dotR = Math.round(8 * scale * sizeFactor);
  const padX = Math.round(20 * scale * sizeFactor);
  const boxW = textW + padX * 2 + dotR * 3;
  const boxH = Math.round(54 * scale * sizeFactor);

  drawRoundedRect(ctx, drawX - boxW, drawY, boxW, boxH, boxH / 2);
  ctx.fillStyle = "rgba(18, 36, 44, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(233, 196, 106, 0.55)";
  ctx.lineWidth = 2 * scale;
  ctx.stroke();

  ctx.fillStyle = "#E9C46A";
  ctx.beginPath();
  ctx.arc(drawX - boxW + padX + dotR, drawY + boxH / 2, dotR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, drawX - boxW + padX + dotR * 3, drawY + boxH / 2 + 1);
  ctx.restore();
  recordBox({
    id: "logo",
    label: "লোগো",
    kind: "logo",
    x: drawX - boxW,
    y: drawY,
    width: boxW,
    height: boxH,
  });
}

function drawFooterBar(
  ctx: CanvasRenderingContext2D,
  state: PhotoCardState,
  w: number,
  h: number,
  barH: number,
  scale: number
) {
  const fScale = activeRenderTransforms.footerScale / 100;
  const scaledBarH = Math.round(barH * fScale);
  const fx = activeRenderTransforms.footerX;
  const y = h - scaledBarH + activeRenderTransforms.footerY;
  ctx.save();
  ctx.translate(fx, 0);
  ctx.fillStyle = state.colors.footerBg;
  ctx.fillRect(0, y, w, scaledBarH);

  // Top accent line
  ctx.fillStyle = state.colors.accent;
  ctx.fillRect(0, y, w, Math.max(4, Math.round(5 * scale)));

  const padX = Math.round(48 * scale);
  const fontSize = Math.round(26 * scale * fScale);
  ctx.font = `600 ${fontSize}px "Hind Siliguri", sans-serif`;
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  if (state.footerCta) {
    ctx.fillText(state.footerCta, padX, y + scaledBarH / 2 + 1);
  }

  if (state.websiteUrl) {
    ctx.textAlign = "right";
    ctx.fillStyle = state.colors.highlightColor || "#E9C46A";
    ctx.font = `700 ${fontSize}px "Outfit", "Hind Siliguri", sans-serif`;
    ctx.fillText(state.websiteUrl, w - padX, y + scaledBarH / 2 + 1);
  }

  if (state.showSocialIcons && !state.websiteUrl) {
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillText("f  ·  ▶  ·  𝕏", w - padX, y + scaledBarH / 2);
  }
  ctx.restore();
  recordBox({
    id: "footer",
    label: "ফুটার ফ্রেম",
    kind: "footer",
    x: fx,
    y,
    width: w,
    height: scaledBarH,
  });
}

function drawQuoteMark(
  ctx: CanvasRenderingContext2D,
  style: PhotoCardState["quoteIconStyle"],
  x: number,
  y: number,
  color: string,
  scale: number
) {
  if (style === "none") return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (style === "classic") {
    ctx.font = `800 ${Math.round(140 * scale)}px Georgia, serif`;
    ctx.textBaseline = "top";
    ctx.fillText("“", x, y - 24 * scale);
  } else if (style === "bold") {
    drawRoundedRect(ctx, x, y, 22 * scale, 56 * scale, 6 * scale);
    ctx.fill();
    drawRoundedRect(ctx, x + 32 * scale, y, 22 * scale, 56 * scale, 6 * scale);
    ctx.fill();
  } else if (style === "slash") {
    ctx.font = `800 ${Math.round(76 * scale)}px "Outfit", sans-serif`;
    ctx.textBaseline = "top";
    ctx.fillText("//", x, y);
  } else if (style === "circle") {
    ctx.beginPath();
    ctx.arc(x + 34 * scale, y + 34 * scale, 34 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#182d36";
    ctx.font = `800 ${Math.round(58 * scale)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("“", x + 34 * scale, y + 46 * scale);
  }
  ctx.restore();
}

function getLayer(state: PhotoCardState, id: string): LayerState | undefined {
  return state.layers.find((l) => l.id === id);
}

export async function renderPhotoCardToCanvas(
  canvas: HTMLCanvasElement,
  state: PhotoCardState,
  template: TemplateDefinition
): Promise<CanvasObjectBox[]> {
  const w = template.width;
  const h = template.height;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  const scale = Math.min(w, h) / 1100;
  const highlightedSet = new Set(state.highlightedWords);

  // Preload all needed images in parallel
  const [mainImg, secondImg, questionerImg, logoImg, customFrameImg, ...extraImgs] = await Promise.all([
    loadImageCached(state.mainImage),
    loadImageCached(state.secondImage),
    loadImageCached(state.questionerImage),
    loadImageCached(state.logoImage),
    loadImageCached(state.customFramePng),
    ...state.layers
      .filter((l) => l.type === "extra-image" && l.imageDataUrl)
      .map((l) => loadImageCached(l.imageDataUrl!)),
  ]);

  const extraImgMap = new Map<string, HTMLImageElement | null>();
  let extraIdx = 0;
  for (const l of state.layers) {
    if (l.type === "extra-image" && l.imageDataUrl) {
      extraImgMap.set(l.id, extraImgs[extraIdx++] ?? null);
    }
  }

  ctx.clearRect(0, 0, w, h);
  activeRecordedBoxes = [];

  activeRenderTransforms = {
    imageFrameX: state.imageFrameX ?? 0,
    imageFrameY: state.imageFrameY ?? 0,
    imageFrameScale: state.imageFrameScale ?? 100,
    badgeX: state.badgeX ?? 0,
    badgeY: state.badgeY ?? 0,
    badgeScale: state.badgeScale ?? 100,
    footerX: state.footerX ?? 0,
    footerY: state.footerY ?? 0,
    footerScale: state.footerScale ?? 100,
    imgBrightness: state.imgBrightness ?? 100,
    imgContrast: state.imgContrast ?? 100,
    imgSaturate: state.imgSaturate ?? 100,
    imgBlur: state.imgBlur ?? 0,
  };

  const layerVisible = (id: string) => {
    const l = getLayer(state, id);
    return l ? l.visible : true;
  };
  const layerAlpha = (id: string) => {
    const l = getLayer(state, id);
    return l ? l.opacity / 100 : 1;
  };

  // ==================== 1. BASE BACKGROUND ====================
  if (layerVisible("frame")) {
    ctx.save();
    ctx.globalAlpha = layerAlpha("frame");
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, state.colors.primaryBg);
    bgGrad.addColorStop(1, state.colors.secondaryBg);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    if (state.showDecorations) {
      // Subtle ambient radial glow
      const glow = ctx.createRadialGradient(w * 0.85, h * 0.15, 20, w * 0.85, h * 0.15, w * 0.55);
      glow.addColorStop(0, `${state.colors.accent}28`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  const footerH = Math.round(86 * scale);
  const pad = Math.round(52 * scale);

  // ==================== 2. LAYOUT-SPECIFIC RENDERING ====================
  const layout = template.layout;

  if (layout === "news-classic" || layout === "psd-ultra-frame") {
    const isUltra = layout === "psd-ultra-frame";
    const imgTop = isUltra ? Math.round(54 * scale) : Math.round(44 * scale);
    const imgH = Math.round(h * 0.52);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, pad, imgTop, w - pad * 2, imgH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(24 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        borderColor: isUltra ? state.colors.accent : undefined,
        borderWidth: isUltra ? Math.round(8 * scale) : undefined,
        placeholderBg: state.colors.cardBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "নিউজের ছবি আপলোড বা লিংক পেস্ট করুন",
      });
      ctx.restore();
    }

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(
        ctx,
        state.badgeText,
        pad + Math.round(20 * scale),
        imgTop + imgH - Math.round(28 * scale),
        state.colors.badgeBg,
        state.colors.badgeText,
        scale
      );
      ctx.restore();
    }

    const textTop = imgTop + imgH + Math.round(46 * scale);
    const textMaxH = h - footerH - textTop - Math.round(28 * scale);

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      const bottomY = drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: textTop, maxWidth: w - pad * 2, maxHeight: state.subheading ? textMaxH * 0.76 : textMaxH },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(58 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: state.alignV,
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );

      if (state.subheading && layerVisible("subheading")) {
        ctx.globalAlpha = layerAlpha("subheading");
        ctx.font = `500 ${Math.round(28 * scale * (state.subheadingSizePct / 100))}px "Hind Siliguri", sans-serif`;
        ctx.fillStyle = state.subheadingColor || state.colors.highlightColor;
        ctx.textAlign = state.alignH;
        const sx = state.alignH === "center" ? w / 2 : state.alignH === "right" ? w - pad : pad;
        ctx.fillText(state.subheading, sx + state.headlineX, Math.min(bottomY + 14 * scale, h - footerH - 40 * scale));
      }
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad - Math.round(16 * scale), imgTop + Math.round(20 * scale), scale, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "news-fullbleed" || layout === "video-reel") {
    const isReel = layout === "video-reel";
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, h - footerH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.primaryBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "ফুল-ব্লিড ছবি যুক্ত করুন",
      });

      // Rich bottom scrim gradient for readable typography
      const scrim = ctx.createLinearGradient(0, h * 0.25, 0, h - footerH);
      scrim.addColorStop(0, "rgba(0,0,0,0.05)");
      scrim.addColorStop(0.5, `${state.colors.primaryBg}AA`);
      scrim.addColorStop(1, `${state.colors.primaryBg}FA`);
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h - footerH);
      ctx.restore();
    }

    if (isReel && state.showDecorations) {
      // Decorative Play Button in upper-center
      const cx = w / 2;
      const cy = h * 0.34;
      const r = Math.round(66 * scale);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = `${state.colors.accent}DD`;
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 24 * scale;
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4 * scale;
      ctx.stroke();

      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.24, cy - r * 0.36);
      ctx.lineTo(cx + r * 0.42, cy);
      ctx.lineTo(cx - r * 0.24, cy + r * 0.36);
      ctx.closePath();
      ctx.fill();

      // Fake video progress bar
      const barY = h - footerH - Math.round(28 * scale);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      drawRoundedRect(ctx, pad, barY, w - pad * 2, Math.round(8 * scale), 4 * scale);
      ctx.fill();
      ctx.fillStyle = state.colors.accent;
      drawRoundedRect(ctx, pad, barY, (w - pad * 2) * 0.38, Math.round(8 * scale), 4 * scale);
      ctx.fill();
      ctx.restore();
    }

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, pad, pad, state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      const textTop = h * 0.56;
      const textMaxH = h - footerH - textTop - Math.round(48 * scale);
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: textTop, maxWidth: w - pad * 2, maxHeight: textMaxH },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(62 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: "bottom",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, pad, scale, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "news-top-split") {
    const topH = Math.round(h * 0.42);
    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, pad, Math.round(42 * scale), state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: Math.round(126 * scale), maxWidth: w - pad * 2, maxHeight: topH - Math.round(150 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(56 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: state.alignV,
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, pad, topH, w - pad * 2, h - footerH - topH - Math.round(28 * scale), state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(22 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.cardBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "সংবাদের ছবি যুক্ত করুন",
      });
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(38 * scale), scale, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "news-card-frame") {
    const outerPad = Math.round(44 * scale);
    const cardW = w - outerPad * 2;
    const cardH = h - footerH - outerPad * 1.5;

    if (layerVisible("frame")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("frame");
      drawRoundedRect(ctx, outerPad, outerPad, cardW, cardH, Math.round(28 * scale));
      ctx.fillStyle = state.colors.cardBg;
      ctx.shadowColor = "rgba(0,0,0,0.18)";
      ctx.shadowBlur = 32 * scale;
      ctx.fill();
      ctx.strokeStyle = `${state.colors.accent}55`;
      ctx.lineWidth = Math.round(3 * scale);
      ctx.stroke();
      ctx.restore();
    }

    const innerPad = Math.round(36 * scale);
    const imgX = outerPad + innerPad;
    const imgY = outerPad + innerPad;
    const imgW = cardW - innerPad * 2;
    const imgH = Math.round(cardH * 0.56);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, imgX, imgY, imgW, imgH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(18 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: "#264653",
        placeholderAccent: state.colors.accent,
        placeholderLabel: "ফিচার্ড ছবি যুক্ত করুন",
      });
      ctx.restore();
    }

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, imgX + 16 * scale, imgY + 16 * scale, state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: imgX,
          y: imgY + imgH + Math.round(30 * scale),
          maxWidth: imgW,
          maxHeight: cardH - imgH - innerPad * 2 - Math.round(30 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(54 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: state.alignV,
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: false,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, imgX + imgW - 14 * scale, imgY + 16 * scale, scale, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "breaking-banner") {
    const bannerH = Math.round(112 * scale);
    if (layerVisible("frame")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("frame");
      ctx.fillStyle = state.colors.accent;
      ctx.fillRect(0, 0, w, bannerH);
      ctx.restore();
    }

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      ctx.font = `800 ${Math.round(44 * scale)}px "Hind Siliguri", sans-serif`;
      ctx.fillStyle = state.colors.badgeText;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(state.badgeText || "🔴 ব্রেকিং নিউজ", pad, bannerH / 2 + 2);
      ctx.restore();
    }

    const imgY = bannerH + Math.round(28 * scale);
    const imgH = Math.round(h * 0.48);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, pad, imgY, w - pad * 2, imgH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(18 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.cardBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "ব্রেকিং নিউজের ছবি দিন",
      });
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      const textTop = imgY + imgH + Math.round(32 * scale);
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: textTop, maxWidth: w - pad * 2, maxHeight: h - footerH - textTop - Math.round(24 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(60 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: state.alignV,
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(26 * scale), scale, state.colors.primaryBg);
      ctx.restore();
    }
  } else if (layout === "quote-editorial") {
    const qPad = Math.round(64 * scale);

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, qPad, qPad, state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - qPad, qPad, scale, state.colors.accent);
      ctx.restore();
    }

    // Quote card container
    const cardY = Math.round(170 * scale);
    const cardH = Math.round(h * 0.44);
    if (layerVisible("frame")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("frame");
      drawRoundedRect(ctx, qPad, cardY, w - qPad * 2, cardH, Math.round(28 * scale));
      ctx.fillStyle = state.colors.cardBg;
      ctx.fill();
      ctx.strokeStyle = `${state.colors.accent}55`;
      ctx.lineWidth = Math.round(3 * scale);
      ctx.stroke();
      ctx.restore();
    }

    drawQuoteMark(ctx, state.quoteIconStyle, qPad + Math.round(40 * scale), cardY + Math.round(32 * scale), state.colors.quoteIcon, scale);

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: qPad + Math.round(44 * scale),
          y: cardY + Math.round(115 * scale),
          maxWidth: w - qPad * 2 - Math.round(88 * scale),
          maxHeight: cardH - Math.round(150 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(54 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: state.alignV,
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    // Bottom speaker section: left info + right portrait
    const bottomY = cardY + cardH + Math.round(44 * scale);
    const portraitSize = Math.round(360 * scale);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(
        ctx,
        mainImg,
        w - qPad - portraitSize,
        bottomY,
        portraitSize,
        portraitSize,
        state.mainImageZoom,
        state.mainImageX,
        state.mainImageY,
        {
          radius: Math.round(28 * scale),
          effect: state.portraitEffect,
          rimColor: state.rimColor,
          placeholderBg: state.colors.secondaryBg,
          placeholderAccent: state.colors.accent,
          placeholderLabel: "বক্তার ছবি",
        }
      );
      ctx.restore();
    }

    // Speaker Name & Designation
    ctx.save();
    const spkX = state.speakerX ?? 0;
    const spkYOff = state.speakerY ?? 0;
    const spkSc = (state.speakerScale ?? 100) / 100;
    const infoMaxW = w - qPad * 2 - portraitSize - Math.round(36 * scale);
    ctx.fillStyle = state.colors.accent;
    drawRoundedRect(ctx, qPad + spkX, bottomY + Math.round(54 * scale) + spkYOff, Math.round(76 * scale * spkSc), Math.round(8 * scale), 4 * scale);
    ctx.fill();

    ctx.fillStyle = state.colors.highlightColor;
    ctx.font = `800 ${Math.round(44 * scale * spkSc)}px "Hind Siliguri", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(state.speakerName || "বক্তার নাম", qPad + spkX, bottomY + Math.round(82 * scale) + spkYOff, infoMaxW);

    ctx.fillStyle = state.colors.textColor;
    ctx.globalAlpha = 0.85;
    ctx.font = `500 ${Math.round(30 * scale * spkSc)}px "Hind Siliguri", sans-serif`;
    ctx.fillText(state.speakerDesignation || "পরিচয় / পদবি", qPad + spkX, bottomY + Math.round(146 * scale * spkSc) + spkYOff, infoMaxW);

    if (state.quoteSource) {
      ctx.globalAlpha = 0.65;
      ctx.font = `500 ${Math.round(24 * scale * spkSc)}px "Hind Siliguri", sans-serif`;
      ctx.fillText(state.quoteSource, qPad + spkX, bottomY + Math.round(202 * scale * spkSc) + spkYOff, infoMaxW);
    }
    ctx.restore();
    recordBox({
      id: "speaker",
      label: "নাম ও পদবি",
      kind: "speaker",
      x: qPad + spkX,
      y: bottomY + Math.round(54 * scale) + spkYOff,
      width: Math.max(180, infoMaxW),
      height: Math.round(180 * scale * spkSc),
    });

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }
  } else if (layout === "quote-qa-split") {
    const qPad = Math.round(56 * scale);
    const qBoxY = Math.round(130 * scale);
    const qBoxH = Math.round(280 * scale);

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, qPad, Math.round(42 * scale), state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - qPad, Math.round(38 * scale), scale, state.colors.accent);
      ctx.restore();
    }

    // Question Box (Top)
    ctx.save();
    drawRoundedRect(ctx, qPad, qBoxY, w - qPad * 2, qBoxH, Math.round(24 * scale));
    ctx.fillStyle = state.colors.cardBg;
    ctx.fill();

    const avatarSize = Math.round(150 * scale);
    drawCoverImage(
      ctx,
      questionerImg,
      qPad + Math.round(28 * scale),
      qBoxY + Math.round((qBoxH - avatarSize) / 2),
      avatarSize,
      avatarSize,
      100,
      0,
      0,
      {
        radius: avatarSize / 2,
        placeholderBg: state.colors.primaryBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "প্রশ্নকারী",
      }
    );

    const qTextX = qPad + avatarSize + Math.round(56 * scale);
    const qTextW = w - qPad * 2 - avatarSize - Math.round(84 * scale);

    ctx.fillStyle = "#E9C46A";
    ctx.font = `700 ${Math.round(24 * scale)}px "Hind Siliguri", sans-serif`;
    ctx.textBaseline = "top";
    ctx.fillText(
      `${state.questionerName || "প্রশ্নকারী"} ${state.questionDate ? "· " + state.questionDate : ""}`,
      qTextX,
      qBoxY + Math.round(34 * scale),
      qTextW
    );

    drawHighlightedTextBlock(
      ctx,
      state.questionText || "প্রশ্ন এখানে লিখুন...",
      new Set(),
      { x: qTextX, y: qBoxY + Math.round(76 * scale), maxWidth: qTextW, maxHeight: qBoxH - Math.round(96 * scale) },
      {
        fontFamily: state.fontFamily,
        baseFontSize: Math.round(36 * scale),
        fontSizePct: 100,
        lineSpacingPct: 125,
        lineMode: "auto",
        alignH: "left",
        alignV: "top",
        textColor: "#FFFFFF",
        highlightColor: "#E9C46A",
        shadow: false,
        offsetX: 0,
        offsetY: 0,
        skipRecord: true,
      }
    );
    ctx.restore();

    // Answer & Speaker section
    const ansTop = qBoxY + qBoxH + Math.round(44 * scale);
    drawQuoteMark(ctx, state.quoteIconStyle, qPad, ansTop, state.colors.quoteIcon, scale * 0.9);

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: qPad, y: ansTop + Math.round(74 * scale), maxWidth: w - qPad * 2, maxHeight: Math.round(370 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(54 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: state.alignV,
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    const spkY = h - footerH - Math.round(340 * scale);
    const pSize = Math.round(290 * scale);
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, w - qPad - pSize, spkY, pSize, pSize, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(24 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.secondaryBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "উত্তরদাতার ছবি",
      });
      ctx.restore();
    }

    ctx.save();
    const spkX2 = state.speakerX ?? 0;
    const spkY2 = state.speakerY ?? 0;
    const spkSc2 = (state.speakerScale ?? 100) / 100;
    ctx.fillStyle = state.colors.highlightColor;
    ctx.font = `800 ${Math.round(42 * scale * spkSc2)}px "Hind Siliguri", sans-serif`;
    ctx.textBaseline = "top";
    ctx.fillText(state.speakerName || "উত্তরদাতার নাম", qPad + spkX2, spkY + Math.round(76 * scale) + spkY2);
    ctx.fillStyle = state.colors.textColor;
    ctx.globalAlpha = 0.85;
    ctx.font = `500 ${Math.round(28 * scale * spkSc2)}px "Hind Siliguri", sans-serif`;
    ctx.fillText(state.speakerDesignation || "পদবি", qPad + spkX2, spkY + Math.round(136 * scale * spkSc2) + spkY2);
    ctx.restore();
    recordBox({
      id: "speaker",
      label: "নাম ও পদবি",
      kind: "speaker",
      x: qPad + spkX2,
      y: spkY + Math.round(70 * scale) + spkY2,
      width: Math.round(420 * scale * spkSc2),
      height: Math.round(120 * scale * spkSc2),
    });

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, footerH, scale);
      ctx.restore();
    }
  } else if (layout === "thumbnail-hero") {
    // 1280 x 720 YouTube Thumbnail
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, h, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.primaryBg,
        placeholderAccent: state.colors.accent,
        placeholderLabel: "থাম্বনেইল ছবি যুক্ত করুন (1280×720)",
      });

      const grad = ctx.createLinearGradient(0, 0, w * 0.8, 0);
      grad.addColorStop(0, `${state.colors.primaryBg}F5`);
      grad.addColorStop(0.55, `${state.colors.primaryBg}C8`);
      grad.addColorStop(1, "rgba(0,0,0,0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Thick border frame
    if (layerVisible("frame")) {
      ctx.save();
      ctx.strokeStyle = state.colors.accent;
      ctx.lineWidth = Math.round(14 * scale);
      ctx.strokeRect(7 * scale, 7 * scale, w - 14 * scale, h - 14 * scale);
      ctx.restore();
    }

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, pad, pad, state.colors.badgeBg, state.colors.badgeText, scale * 1.05);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: Math.round(150 * scale), maxWidth: w * 0.62, maxHeight: h - Math.round(230 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(72 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, pad, scale * 0.95, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "thumbnail-split-2") {
    // 2-Panel Split Thumbnail (1280x720)
    const halfW = w / 2;
    const splitH = Math.round(h * 0.68);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, halfW - 4, splitH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: "#1b333d",
        placeholderAccent: state.colors.accent,
        placeholderLabel: "১ম ছবি (বাম প্যানেল)",
      });
      ctx.restore();
    }

    if (layerVisible("secondImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("secondImage");
      drawCoverImage(ctx, secondImg, halfW + 4, 0, halfW - 4, splitH, state.secondImageZoom, state.secondImageX, state.secondImageY, {
        placeholderBg: "#264653",
        placeholderAccent: "#E76F51",
        placeholderLabel: "২য় ছবি (ডান প্যানেল)",
      });
      ctx.restore();
    }

    // Center divider & VS badge
    ctx.save();
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(halfW - 5, 0, 10, splitH);

    // Bottom headline bar
    ctx.fillStyle = state.colors.primaryBg;
    ctx.fillRect(0, splitH, w, h - splitH);
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(0, splitH, w, 8);
    ctx.restore();

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, halfW, splitH - Math.round(28 * scale), state.colors.badgeBg, state.colors.badgeText, scale, "center");
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: splitH + Math.round(26 * scale), maxWidth: w - pad * 2, maxHeight: h - splitH - Math.round(42 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(54 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - Math.round(28 * scale), Math.round(24 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "thumbnail-triptych-3") {
    // 3-Panel Triptych Thumbnail (1280x720) with red focus circle on right panel
    const colW = w / 3;
    const panelH = Math.round(h * 0.68);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, colW - 3, panelH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        placeholderBg: "#1b333d",
        placeholderAccent: "#2A9D8F",
        placeholderLabel: "মূল ছবি",
      });
      drawCoverImage(ctx, mainImg, colW * 2 + 3, 0, colW - 3, panelH, state.mainImageZoom * 1.35, state.mainImageX, state.mainImageY, {
        placeholderBg: "#162932",
        placeholderAccent: "#E76F51",
        placeholderLabel: "ফোকাস জুম",
      });
      ctx.restore();
    }

    if (layerVisible("secondImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("secondImage");
      drawCoverImage(ctx, secondImg, colW + 3, 0, colW - 6, panelH, state.secondImageZoom, state.secondImageX, state.secondImageY, {
        placeholderBg: "#264653",
        placeholderAccent: "#E9C46A",
        placeholderLabel: "২য় ছবি (মাঝে)",
      });
      ctx.restore();
    }

    // Dividers + Red focus ring on right panel
    ctx.save();
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(colW - 3, 0, 6, panelH);
    ctx.fillRect(colW * 2 - 3, 0, 6, panelH);

    if (state.showDecorations) {
      ctx.beginPath();
      ctx.arc(colW * 2.5, panelH * 0.48, Math.round(92 * scale), 0, Math.PI * 2);
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = Math.round(10 * scale);
      ctx.shadowColor = "rgba(239,68,68,0.6)";
      ctx.shadowBlur = 18;
      ctx.stroke();
    }

    ctx.fillStyle = state.colors.primaryBg;
    ctx.fillRect(0, panelH, w, h - panelH);
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(0, panelH, w, 8);
    ctx.restore();

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, Math.round(28 * scale), Math.round(24 * scale), state.colors.badgeBg, state.colors.badgeText, scale * 0.9);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: panelH + Math.round(24 * scale), maxWidth: w - pad * 2, maxHeight: h - panelH - Math.round(38 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(54 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - Math.round(28 * scale), Math.round(24 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "news-black-minimal") {
    // Viral Pitch-Black / Two-Tone Minimal News Card (Screenshot #2 top-left & bottom-left style!)
    const hasTopLight = state.colors.secondaryBg !== state.colors.primaryBg;
    const imgTop = Math.round(hasTopLight ? 92 * scale : 44 * scale);
    const imgH = Math.round(h * 0.52);

    if (hasTopLight && layerVisible("frame")) {
      ctx.save();
      ctx.fillStyle = state.colors.secondaryBg;
      ctx.fillRect(0, 0, w, imgTop + imgH + Math.round(36 * scale));
      ctx.fillStyle = state.colors.primaryBg;
      ctx.fillRect(0, imgTop + imgH + Math.round(36 * scale), w, h);
      ctx.restore();
    }

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, pad, imgTop, w - pad * 2, imgH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(12 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        borderColor: `${state.colors.accent}88`,
        borderWidth: Math.round(4 * scale),
        placeholderBg: "#18181b",
        placeholderAccent: state.colors.accent,
      });
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      const textTop = imgTop + imgH + Math.round(62 * scale);
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: textTop, maxWidth: w - pad * 2, maxHeight: h - textTop - Math.round(120 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(60 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    // Centered minimal pill CTA at bottom
    if (layerVisible("footer") && state.footerCta) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawBadgePill(
        ctx,
        state.footerCta,
        w / 2,
        h - Math.round(86 * scale),
        state.colors.badgeBg,
        state.colors.badgeText,
        scale * 0.9,
        "center",
        "footer"
      );
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(
        ctx,
        state,
        logoImg,
        hasTopLight ? w / 2 + Math.round(110 * scale) : w - pad,
        Math.round(22 * scale),
        scale * 0.9,
        state.colors.accent
      );
      ctx.restore();
    }
  } else if (layout === "news-crimson-bottom") {
    // Viral Full-Width Top Photo + Bold Bottom Gradient Block (Screenshot #2 bottom-middle style!)
    const splitY = Math.round(h * 0.58);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, splitY + Math.round(30 * scale), state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: "#1e293b",
        placeholderAccent: state.colors.accent,
      });
      ctx.restore();
    }

    if (layerVisible("frame")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("frame");
      const blockGrad = ctx.createLinearGradient(0, splitY, 0, h);
      blockGrad.addColorStop(0, state.colors.primaryBg);
      blockGrad.addColorStop(1, state.colors.secondaryBg);
      ctx.fillStyle = blockGrad;
      ctx.fillRect(0, splitY, w, h - splitY);

      // Crisp accent divider line
      ctx.fillStyle = state.colors.accent;
      ctx.fillRect(0, splitY, w, Math.round(8 * scale));
      ctx.restore();
    }

    if (layerVisible("badge")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, pad, Math.round(32 * scale), state.colors.badgeBg, state.colors.badgeText, scale * 0.9);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: splitY + Math.round(38 * scale), maxWidth: w - pad * 2, maxHeight: h - splitY - Math.round(145 * scale) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(62 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: state.textShadow,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer") && state.footerCta) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawBadgePill(
        ctx,
        state.footerCta,
        w / 2,
        h - Math.round(88 * scale),
        state.colors.footerBg,
        "#FFFFFF",
        scale * 0.88,
        "center",
        "footer"
      );
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(28 * scale), scale * 0.9, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "quote-halftone-arc") {
    // Viral Halftone Arc Quote Card (Screenshot #2 top-middle style!)
    if (layerVisible("frame")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("frame");
      ctx.fillStyle = state.colors.primaryBg;
      ctx.fillRect(0, 0, w, h);

      // Subtle halftone dot matrix
      if (state.showDecorations) {
        ctx.fillStyle = `${state.colors.accent}22`;
        const step = Math.round(34 * scale);
        for (let gx = step; gx < w; gx += step) {
          for (let gy = step; gy < h; gy += step) {
            ctx.beginPath();
            ctx.arc(gx, gy, Math.round(3 * scale), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Clean right-edge curved accent wave framing the portrait (never crossing left headline)
        ctx.strokeStyle = state.colors.accent;
        ctx.lineWidth = Math.round(30 * scale);
        ctx.beginPath();
        ctx.arc(w * 1.06, h * 0.64, Math.min(w, h) * 0.48, Math.PI * 0.92, Math.PI * 1.48);
        ctx.stroke();

        // Warm gold bottom-left accent arc
        ctx.strokeStyle = state.colors.quoteIcon;
        ctx.lineWidth = Math.round(24 * scale);
        ctx.beginPath();
        ctx.arc(w * 0.02, h * 0.98, Math.min(w, h) * 0.24, Math.PI * 1.5, Math.PI * 1.98);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Speaker Portrait on Right-Bottom
    const pW = Math.round(w * 0.48);
    const pH = Math.round(h * 0.62);
    const pX = w - pW - Math.round(32 * scale);
    const pY = h - pH - Math.round(32 * scale);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, pX, pY, pW, pH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        radius: Math.round(36 * scale),
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: "#dbeafe",
        placeholderAccent: state.colors.accent,
      });
      ctx.restore();
    }

    // Quote Icon & Left Quote Text
    drawQuoteMark(ctx, state.quoteIconStyle, pad, Math.round(92 * scale), state.colors.accent, scale * 0.85);

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: Math.round(170 * scale), maxWidth: w * 0.5, maxHeight: h * 0.54 },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(52 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "left",
          alignV: "top",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: false,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    // Clean White Floating Name Pill over Bottom-Right Portrait
    ctx.save();
    const spkSc3 = (state.speakerScale ?? 100) / 100;
    const pillW = Math.round(pW * 0.88 * spkSc3);
    const pillH = Math.round(118 * scale * spkSc3);
    const pillX = pX + (pW - pillW) / 2 + (state.speakerX ?? 0);
    const pillY = h - pillH - Math.round(52 * scale) + (state.speakerY ?? 0);
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, Math.round(18 * scale));
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.shadowColor = "rgba(0,0,0,0.16)";
    ctx.shadowBlur = 18 * scale;
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.fillStyle = state.colors.textColor;
    ctx.font = `800 ${Math.round(34 * scale * spkSc3)}px "Hind Siliguri", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(state.speakerName || "বক্তার নাম", pillX + Math.round(24 * scale * spkSc3), pillY + Math.round(20 * scale * spkSc3), pillW - Math.round(48 * scale * spkSc3));

    ctx.fillStyle = "#475569";
    ctx.font = `500 ${Math.round(23 * scale * spkSc3)}px "Hind Siliguri", sans-serif`;
    ctx.fillText(state.speakerDesignation || "পরিচয় / পদবি", pillX + Math.round(24 * scale * spkSc3), pillY + Math.round(68 * scale * spkSc3), pillW - Math.round(48 * scale * spkSc3));
    ctx.restore();
    recordBox({
      id: "speaker",
      label: "নাম ও পদবি",
      kind: "speaker",
      x: pillX,
      y: pillY,
      width: pillW,
      height: pillH,
    });

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(32 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "thumbnail-center-doc") {
    // Viral Gold Focus Documentary / Center-Logo Thumbnail (Screenshot #2 top-right style!)
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, h, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: "#0f172a",
        placeholderAccent: state.colors.accent,
      });

      // Cinematic center dark band vignette
      const grad = ctx.createLinearGradient(0, h * 0.15, 0, h);
      grad.addColorStop(0, "rgba(0,0,0,0.18)");
      grad.addColorStop(0.45, "rgba(0,0,0,0.68)");
      grad.addColorStop(1, "rgba(0,0,0,0.92)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Center pill/capsule channel badge right above headline (never clips Bengali text)
    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      const bScale = scale * (activeRenderTransforms.badgeScale / 100);
      const badgeLabel = state.badgeText.trim();
      const bFont = Math.round(26 * bScale);
      ctx.font = `800 ${bFont}px "Hind Siliguri", sans-serif`;
      const tw = ctx.measureText(badgeLabel).width;
      const bw = Math.max(Math.round(92 * bScale), tw + Math.round(44 * bScale));
      const bh = Math.round(54 * bScale);
      const cx = w / 2 + activeRenderTransforms.badgeX;
      const cy = Math.round(h * 0.42) + activeRenderTransforms.badgeY;

      drawRoundedRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, bh / 2);
      ctx.fillStyle = state.colors.badgeBg;
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 18 * bScale;
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.round(3.5 * bScale);
      ctx.stroke();

      ctx.shadowColor = "transparent";
      ctx.fillStyle = state.colors.badgeText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeLabel, cx, cy + 1);
      ctx.restore();
      recordBox({
        id: "badge",
        label: "ক্যাটাগরি ব্যাজ",
        kind: "badge",
        x: cx - bw / 2,
        y: cy - bh / 2,
        width: bw,
        height: bh,
      });
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        { x: pad, y: Math.round(h * 0.54), maxWidth: w - pad * 2, maxHeight: Math.round(h * 0.28) },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(70 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "top",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (state.subheading && layerVisible("subheading")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("subheading");
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = `600 ${Math.round(30 * scale)}px "Hind Siliguri", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(state.subheading, w / 2, h - Math.round(38 * scale));
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(24 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-glass-neon") {
    // 1. Cyber Glassmorphism + Neon HUD Frame
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, h, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.primaryBg,
        placeholderAccent: state.colors.accent,
      });
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(0,0,0,0.18)");
      grad.addColorStop(0.5, "rgba(0,0,0,0.45)");
      grad.addColorStop(1, "rgba(0,0,0,0.88)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Neon corner HUD brackets
    ctx.save();
    ctx.strokeStyle = state.colors.accent;
    ctx.lineWidth = Math.round(5 * scale);
    ctx.shadowColor = state.colors.accent;
    ctx.shadowBlur = Math.round(16 * scale);
    const m = Math.round(32 * scale);
    const arm = Math.round(56 * scale);
    ctx.beginPath();
    ctx.moveTo(m, m + arm); ctx.lineTo(m, m); ctx.lineTo(m + arm, m);
    ctx.moveTo(w - m - arm, m); ctx.lineTo(w - m, m); ctx.lineTo(w - m, m + arm);
    ctx.moveTo(m, h - m - arm); ctx.lineTo(m, h - m); ctx.lineTo(m + arm, h - m);
    ctx.moveTo(w - m - arm, h - m); ctx.lineTo(w - m, h - m); ctx.lineTo(w - m, h - m - arm);
    ctx.stroke();
    ctx.restore();

    // Frosted Glass Headline Panel
    const panelX = Math.round(pad * 0.9);
    const panelW = w - panelX * 2;
    const panelH = Math.round(h * 0.34);
    const panelY = h - panelH - Math.round(pad * 1.3);
    ctx.save();
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, Math.round(28 * scale));
    ctx.fillStyle = `${state.colors.primaryBg}CC`;
    ctx.fill();
    ctx.strokeStyle = state.colors.accent;
    ctx.lineWidth = Math.round(2.5 * scale);
    ctx.stroke();
    ctx.restore();

    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(
        ctx,
        state.badgeText,
        panelX + Math.round(28 * scale),
        panelY - Math.round(24 * scale),
        state.colors.badgeBg,
        state.colors.badgeText,
        scale,
        "left"
      );
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: panelX + Math.round(32 * scale),
          y: panelY + Math.round(44 * scale),
          maxWidth: panelW - Math.round(64 * scale),
          maxHeight: panelH - Math.round(78 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(52 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(66 * scale), scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(46 * scale), scale * 0.9, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-magazine-vogue") {
    // 2. High-Fashion Editorial Magazine Cover
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, h, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.primaryBg,
        placeholderAccent: state.colors.accent,
      });
      const grad = ctx.createLinearGradient(0, h * 0.35, 0, h);
      grad.addColorStop(0, "rgba(0,0,0,0.04)");
      grad.addColorStop(0.55, `${state.colors.primaryBg}B8`);
      grad.addColorStop(1, state.colors.primaryBg);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Top Magazine Masthead Scrim & Rule (ensures crisp readability over bright photos)
    ctx.save();
    const topScrim = ctx.createLinearGradient(0, 0, 0, Math.round(130 * scale));
    topScrim.addColorStop(0, "rgba(0,0,0,0.58)");
    topScrim.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, w, Math.round(130 * scale));
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(pad, Math.round(32 * scale), w - pad * 2, Math.round(4 * scale));
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = Math.round(10 * scale);
    ctx.font = `800 ${Math.round(24 * scale)}px "Hind Siliguri", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText((state.portalName || "SPECIAL EDITION").toUpperCase(), pad, Math.round(46 * scale));
    ctx.restore();

    // Left vertical editorial accent bar beside headline
    const hlY = Math.round(h * 0.64);
    const hlH = Math.round(h * 0.24);
    ctx.save();
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(pad, hlY, Math.round(10 * scale), hlH);
    ctx.restore();

    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(
        ctx,
        state.badgeText,
        pad,
        hlY - Math.round(72 * scale),
        state.colors.badgeBg,
        state.colors.badgeText,
        scale,
        "left"
      );
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: pad + Math.round(28 * scale),
          y: hlY,
          maxWidth: w - pad * 2 - Math.round(28 * scale),
          maxHeight: hlH,
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(56 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "left",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(72 * scale), scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(44 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-diagonal-slash") {
    // 3. Kinetic Diagonal Slash Sports & Breaking Layout
    const splitY = Math.round(h * 0.57);
    const slant = Math.round(58 * scale);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, splitY + slant + 20, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.secondaryBg,
        placeholderAccent: state.colors.accent,
      });
      ctx.restore();
    }

    // Diagonal slash solid bottom panel
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, splitY + slant);
    ctx.lineTo(w, splitY - slant);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const bgGrad = ctx.createLinearGradient(0, splitY - slant, w, h);
    bgGrad.addColorStop(0, state.colors.primaryBg);
    bgGrad.addColorStop(1, state.colors.secondaryBg);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Accent neon diagonal stripe
    ctx.beginPath();
    ctx.moveTo(0, splitY + slant);
    ctx.lineTo(w, splitY - slant);
    ctx.strokeStyle = state.colors.accent;
    ctx.lineWidth = Math.round(14 * scale);
    ctx.stroke();
    ctx.restore();

    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, pad, Math.round(36 * scale), state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: pad,
          y: splitY + Math.round(28 * scale),
          maxWidth: w - pad * 2,
          maxHeight: h - splitY - Math.round(118 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(56 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: state.alignH,
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(74 * scale), scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(36 * scale), scale * 0.9, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-royal-arch") {
    // 4. Royal Arch & Gold Foil Heritage Frame (Luxury / Islamic / Quote / Special)
    // Ornate double border
    const bm = Math.round(24 * scale);
    ctx.save();
    ctx.strokeStyle = state.colors.accent;
    ctx.lineWidth = Math.round(3 * scale);
    drawRoundedRect(ctx, bm, bm, w - bm * 2, h - bm * 2, Math.round(20 * scale));
    ctx.stroke();
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = Math.round(1.5 * scale);
    drawRoundedRect(ctx, bm + Math.round(10 * scale), bm + Math.round(10 * scale), w - (bm + Math.round(10 * scale)) * 2, h - (bm + Math.round(10 * scale)) * 2, Math.round(14 * scale));
    ctx.stroke();
    ctx.restore();

    // Arched Photo Window
    const archW = Math.round(w * 0.72);
    const archH = Math.round(h * 0.46);
    const archX = Math.round((w - archW) / 2);
    const archY = Math.round(h * 0.11);
    const archR = Math.round(archW / 2);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      ctx.beginPath();
      ctx.moveTo(archX, archY + archH);
      ctx.lineTo(archX, archY + Math.min(archR, archH * 0.55));
      ctx.quadraticCurveTo(archX, archY, archX + archW / 2, archY);
      ctx.quadraticCurveTo(archX + archW, archY, archX + archW, archY + Math.min(archR, archH * 0.55));
      ctx.lineTo(archX + archW, archY + archH);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      drawCoverImage(ctx, mainImg, archX, archY, archW, archH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.cardBg,
        placeholderAccent: state.colors.accent,
      });
      ctx.restore();
      ctx.strokeStyle = state.colors.accent;
      ctx.lineWidth = Math.round(5 * scale);
      ctx.stroke();
      ctx.restore();
    }

    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, Math.round(w * 0.08), Math.round(44 * scale), state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: pad + Math.round(16 * scale),
          y: archY + archH + Math.round(28 * scale),
          maxWidth: w - (pad + Math.round(16 * scale)) * 2,
          maxHeight: h - (archY + archH) - Math.round(128 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(50 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: false,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(70 * scale), scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - Math.round(w * 0.08), Math.round(44 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-polaroid-editorial") {
    // 5. Elevated Polaroid Scrapbook Editorial Frame (clean top logo clearance & neat badge placement)
    const frameW = Math.round(w * 0.80);
    const frameH = Math.round(h * 0.48);
    const frameX = Math.round((w - frameW) / 2);
    const frameY = Math.round(h * 0.13);
    const borderPx = Math.round(18 * scale);

    // Crisp White Polaroid Backing with soft shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = Math.round(32 * scale);
    ctx.shadowOffsetY = Math.round(16 * scale);
    drawRoundedRect(ctx, frameX, frameY, frameW, frameH + Math.round(48 * scale), Math.round(12 * scale));
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(
        ctx,
        mainImg,
        frameX + borderPx,
        frameY + borderPx,
        frameW - borderPx * 2,
        frameH - borderPx * 1.5,
        state.mainImageZoom,
        state.mainImageX,
        state.mainImageY,
        {
          radius: Math.round(6 * scale),
          effect: state.portraitEffect,
          rimColor: state.rimColor,
          placeholderBg: state.colors.cardBg,
          placeholderAccent: state.colors.accent,
        }
      );
      ctx.restore();
    }

    // Accent tape strip at top center of polaroid
    ctx.save();
    ctx.fillStyle = state.colors.accent;
    ctx.globalAlpha = 0.92;
    drawRoundedRect(ctx, w / 2 - Math.round(66 * scale), frameY - Math.round(15 * scale), Math.round(132 * scale), Math.round(28 * scale), Math.round(6 * scale));
    ctx.fill();
    ctx.restore();

    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, frameX + borderPx, frameY + frameH - Math.round(4 * scale), state.colors.badgeBg, state.colors.badgeText, scale * 0.85);
      ctx.restore();
    }

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: pad,
          y: frameY + frameH + Math.round(64 * scale),
          maxWidth: w - pad * 2,
          maxHeight: h - (frameY + frameH) - Math.round(155 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(52 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: false,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(72 * scale), scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(28 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-tv-broadcast") {
    // 6. 24/7 Live TV Broadcast Studio Lower-Third Chyron
    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, 0, w, h, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: "#0F172A",
        placeholderAccent: state.colors.accent,
      });
      const grad = ctx.createLinearGradient(0, h * 0.45, 0, h);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.65, "rgba(0,0,0,0.65)");
      grad.addColorStop(1, "rgba(0,0,0,0.92)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Top-left LIVE indicator pill
    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, `● ${state.badgeText}`, pad, Math.round(36 * scale), state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    // Broadcast Lower-Third Chyron Box
    const chyronY = Math.round(h * 0.66);
    const chyronH = Math.round(h * 0.24);
    ctx.save();
    ctx.fillStyle = state.colors.primaryBg;
    ctx.fillRect(0, chyronY, w, chyronH);
    // Top glowing broadcast accent bar
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(0, chyronY, w, Math.round(10 * scale));
    // Left vertical ticker stripe
    ctx.fillStyle = state.colors.badgeBg;
    ctx.fillRect(0, chyronY, Math.round(22 * scale), chyronH);
    ctx.restore();

    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: pad + Math.round(16 * scale),
          y: chyronY + Math.round(20 * scale),
          maxWidth: w - pad * 2 - Math.round(16 * scale),
          maxHeight: chyronH - Math.round(32 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(54 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "left",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(h - (chyronY + chyronH)), scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(36 * scale), scale * 0.9, state.colors.accent);
      ctx.restore();
    }
  } else if (layout === "exclusive-vs-poll") {
    // 7. Split-Screen VS / Poll Debate Card (Highest Facebook Comment Engagement!)
    const splitTop = Math.round(h * 0.14);
    const splitH = Math.round(h * 0.50);
    const halfW = Math.round(w / 2);

    if (layerVisible("mainImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("mainImage");
      drawCoverImage(ctx, mainImg, 0, splitTop, halfW - 3, splitH, state.mainImageZoom, state.mainImageX, state.mainImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.cardBg,
        placeholderAccent: state.colors.accent,
      });
      ctx.restore();
    }

    if (layerVisible("secondImage")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("secondImage");
      drawCoverImage(ctx, secondImg || mainImg, halfW + 3, splitTop, w - halfW - 3, splitH, state.secondImageZoom, state.secondImageX, state.secondImageY, {
        effect: state.portraitEffect,
        rimColor: state.rimColor,
        placeholderBg: state.colors.secondaryBg,
        placeholderAccent: state.colors.badgeBg,
      });
      ctx.restore();
    }

    // Center vertical neon divider + glowing VS badge
    ctx.save();
    ctx.fillStyle = state.colors.accent;
    ctx.fillRect(halfW - Math.round(4 * scale), splitTop, Math.round(8 * scale), splitH);

    const vsR = Math.round(52 * scale);
    const vsY = splitTop + Math.round(splitH / 2);
    ctx.beginPath();
    ctx.arc(halfW, vsY, vsR, 0, Math.PI * 2);
    ctx.fillStyle = state.colors.badgeBg;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = Math.round(24 * scale);
    ctx.fill();
    ctx.lineWidth = Math.round(6 * scale);
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();

    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(42 * scale)}px "Hind Siliguri", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VS", halfW, vsY + 2);
    ctx.restore();

    // Top bar with badge & logo
    if (layerVisible("badge") && state.badgeText.trim()) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("badge");
      drawBadgePill(ctx, state.badgeText, pad, Math.round(36 * scale), state.colors.badgeBg, state.colors.badgeText, scale);
      ctx.restore();
    }

    if (layerVisible("logo")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("logo");
      drawLogoOrWatermark(ctx, state, logoImg, w - pad, Math.round(36 * scale), scale * 0.85, state.colors.accent);
      ctx.restore();
    }

    // Bottom Debate Headline Panel
    const hlY = splitTop + splitH + Math.round(22 * scale);
    if (layerVisible("headline")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("headline");
      drawHighlightedTextBlock(
        ctx,
        state.headline,
        highlightedSet,
        {
          x: pad,
          y: hlY,
          maxWidth: w - pad * 2,
          maxHeight: h - hlY - Math.round(98 * scale),
        },
        {
          fontFamily: state.fontFamily,
          baseFontSize: Math.round(52 * scale),
          fontSizePct: state.fontSizePct,
          lineSpacingPct: state.lineSpacingPct,
          lineMode: state.lineMode,
          alignH: "center",
          alignV: "middle",
          textColor: state.colors.textColor,
          highlightColor: state.colors.highlightColor,
          shadow: true,
          offsetX: state.headlineX,
          offsetY: state.headlineY,
        }
      );
      ctx.restore();
    }

    if (layerVisible("footer")) {
      ctx.save();
      ctx.globalAlpha = layerAlpha("footer");
      drawFooterBar(ctx, state, w, h, Math.round(74 * scale), scale);
      ctx.restore();
    }
  }

  // ==================== 3. CUSTOM PNG FRAME OVERLAY ====================
  if (customFrameImg && customFrameImg.naturalWidth > 0) {
    ctx.save();
    ctx.drawImage(customFrameImg, 0, 0, w, h);
    ctx.restore();
  }

  // ==================== 4. EXTRA IMAGE & FREE-TEXT LAYERS ====================
  for (const layer of state.layers) {
    if (!layer.visible) continue;
    if (layer.type === "extra-image") {
      const img = extraImgMap.get(layer.id);
      if (!img) continue;
      ctx.save();
      ctx.globalAlpha = layer.opacity / 100;
      const lw = layer.width ?? Math.round(320 * scale);
      const lh = layer.height ?? Math.round((lw / img.naturalWidth) * img.naturalHeight);
      const lx = layer.x ?? (w - lw) / 2;
      const ly = layer.y ?? (h - lh) / 2;
      drawRoundedRect(ctx, lx, ly, lw, lh, 12 * scale);
      ctx.clip();
      ctx.drawImage(img, lx, ly, lw, lh);
      ctx.restore();
      if (!layer.locked) {
        recordBox({
          id: layer.id,
          label: layer.name,
          kind: "extra-image",
          x: lx,
          y: ly,
          width: lw,
          height: lh,
        });
      }
    } else if (layer.type === "free-text" && layer.text?.trim()) {
      ctx.save();
      ctx.globalAlpha = layer.opacity / 100;
      const fSize = Math.round((layer.fontSize ?? 40) * scale);
      const spec = getFontCssSpec(layer.fontFamily || state.fontFamily);
      ctx.font = `${spec.weight} ${fSize}px ${spec.family}`;
      const textW = ctx.measureText(layer.text).width;
      const padX = Math.round(20 * scale);
      const padY = Math.round(12 * scale);
      const lx = layer.x ?? w / 2 - textW / 2;
      const ly = layer.y ?? h / 2;

      if (layer.bgStyle && layer.bgStyle !== "none") {
        const bgMap: Record<string, string> = {
          dark: "rgba(18, 36, 44, 0.88)",
          gold: "#E9C46A",
          teal: "#2A9D8F",
          coral: "#E76F51",
        };
        drawRoundedRect(ctx, lx - padX, ly - padY, textW + padX * 2, fSize + padY * 2, 12 * scale);
        ctx.fillStyle = bgMap[layer.bgStyle] || "rgba(0,0,0,0.8)";
        ctx.fill();
      }

      ctx.fillStyle = layer.color || "#FFFFFF";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.shadowColor = layer.bgStyle === "none" ? "rgba(0,0,0,0.55)" : "transparent";
      ctx.shadowBlur = 10;
      ctx.fillText(layer.text, lx, ly);
      ctx.restore();
      if (!layer.locked) {
        recordBox({
          id: layer.id,
          label: layer.name,
          kind: "free-text",
          x: lx - padX,
          y: ly - padY,
          width: textW + padX * 2,
          height: fSize + padY * 2,
        });
      }
    }
  }

  return [...activeRecordedBoxes];
}

export interface CanvasObjectBox {
  id: string;
  label: string;
  kind: "mainImage" | "secondImage" | "badge" | "headline" | "speaker" | "footer" | "logo" | "extra-image" | "free-text";
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getObjectBoundingBoxes(
  state: PhotoCardState,
  template: TemplateDefinition
): CanvasObjectBox[] {
  const w = template.width;
  const h = template.height;
  const scale = w / 1200;
  const pad = Math.round(52 * scale);
  const footerH = Math.round(86 * scale);
  const boxes: CanvasObjectBox[] = [];

  const isVisible = (id: string) => {
    const l = state.layers.find((x) => x.id === id);
    return l ? l.visible && !l.locked : true;
  };

  // 1. Main Image Box (approximate visual region per layout)
  if (isVisible("mainImage")) {
    let ix = pad;
    let iy = Math.round(44 * scale);
    let iw = w - pad * 2;
    let ih = Math.round(h * 0.52);

    if (template.layout === "news-fullbleed" || template.layout === "video-reel" || template.layout === "thumbnail-hero" || template.layout === "thumbnail-center-doc") {
      ix = 0;
      iy = 0;
      iw = w;
      ih = h - (template.layout.startsWith("thumbnail") ? 0 : footerH);
    } else if (template.layout === "news-top-split") {
      iy = Math.round(h * 0.42);
      ih = h - footerH - iy - Math.round(28 * scale);
    } else if (template.layout === "quote-editorial") {
      const pSize = Math.round(360 * scale);
      ix = w - Math.round(64 * scale) - pSize;
      iy = Math.round(170 * scale) + Math.round(h * 0.44) + Math.round(44 * scale);
      iw = pSize;
      ih = pSize;
    } else if (template.layout === "quote-halftone-arc") {
      iw = Math.round(w * 0.48);
      ih = Math.round(h * 0.62);
      ix = w - iw - Math.round(32 * scale);
      iy = h - ih - Math.round(32 * scale);
    } else if (template.layout === "thumbnail-split-2") {
      ix = 0;
      iy = 0;
      iw = w / 2;
      ih = Math.round(h * 0.68);
    }

    const frameSc = (state.imageFrameScale ?? 100) / 100;
    const fw = iw * frameSc;
    const fh = ih * frameSc;
    const fx = ix + (iw - fw) / 2 + (state.imageFrameX ?? 0);
    const fy = iy + (ih - fh) / 2 + (state.imageFrameY ?? 0);

    boxes.push({
      id: "mainImage",
      label: "ছবির ফ্রেম",
      kind: "mainImage",
      x: fx,
      y: fy,
      width: fw,
      height: fh,
    });
  }

  // 1b. Second Split Image Box
  if (template.supportsSplitPhoto && isVisible("secondImage")) {
    const isTrip = template.layout === "thumbnail-triptych-3";
    const sx = isTrip ? w / 3 : w / 2;
    const sw = isTrip ? w / 3 : w / 2;
    const sh = Math.round(h * 0.68);
    boxes.push({
      id: "secondImage",
      label: "২য় ছবির ফ্রেম",
      kind: "secondImage",
      x: sx,
      y: 0,
      width: sw,
      height: sh,
    });
  }

  // 1c. Category Badge Box
  if (isVisible("badge") && state.badgeText.trim()) {
    const bScale = scale * ((state.badgeScale ?? 100) / 100);
    const bw = Math.max(Math.round(160 * bScale), Math.round(state.badgeText.length * 18 * bScale + 48 * bScale));
    const bh = Math.round(52 * bScale);
    let bx = pad + Math.round(20 * scale);
    let by = Math.round(44 * scale) + Math.round(h * 0.52) - Math.round(28 * scale);
    if (
      template.layout === "news-fullbleed" ||
      template.layout === "video-reel" ||
      template.layout === "news-top-split" ||
      template.layout === "thumbnail-hero" ||
      template.layout === "news-crimson-bottom"
    ) {
      bx = pad;
      by = Math.round(40 * scale);
    } else if (template.layout === "thumbnail-center-doc") {
      bx = w / 2 - bw / 2;
      by = Math.round(h * 0.44) - bh / 2;
    }
    boxes.push({
      id: "badge",
      label: "ক্যাটাগরি ব্যাজ",
      kind: "badge",
      x: bx + (state.badgeX ?? 0),
      y: by + (state.badgeY ?? 0),
      width: bw,
      height: bh,
    });
  }

  // 1d. Footer Bar Box
  if (isVisible("footer") && !template.layout.startsWith("thumbnail")) {
    const fScale = (state.footerScale ?? 100) / 100;
    const fh = Math.round(footerH * fScale);
    boxes.push({
      id: "footer",
      label: "ফুটার ফ্রেম",
      kind: "footer",
      x: state.footerX ?? 0,
      y: h - fh + (state.footerY ?? 0),
      width: w,
      height: fh,
    });
  }

  // 2. Headline Box
  if (isVisible("headline")) {
    let hx = pad + state.headlineX;
    let hy = Math.round(h * 0.6) + state.headlineY;
    let hw = w - pad * 2;
    let hh = Math.round(h * 0.25);

    if (template.layout === "news-top-split") {
      hy = Math.round(120 * scale) + state.headlineY;
      hh = Math.round(h * 0.28);
    } else if (template.layout === "quote-editorial") {
      hx = Math.round(108 * scale) + state.headlineX;
      hy = Math.round(270 * scale) + state.headlineY;
      hw = w - Math.round(216 * scale);
      hh = Math.round(h * 0.3);
    } else if (template.layout === "quote-halftone-arc") {
      hx = pad + state.headlineX;
      hy = Math.round(165 * scale) + state.headlineY;
      hw = Math.round(w * 0.5);
      hh = Math.round(h * 0.52);
    } else if (template.layout === "thumbnail-hero") {
      hx = pad + state.headlineX;
      hy = Math.round(150 * scale) + state.headlineY;
      hw = Math.round(w * 0.62);
      hh = Math.round(h * 0.64);
    } else if (template.layout === "thumbnail-center-doc") {
      hy = Math.round(h * 0.53) + state.headlineY;
      hh = Math.round(h * 0.28);
    } else if (template.layout === "thumbnail-split-2" || template.layout === "thumbnail-triptych-3") {
      hy = Math.round(h * 0.7) + state.headlineY;
      hh = Math.round(h * 0.26);
    }

    boxes.push({
      id: "headline",
      label: "মূল শিরোনাম",
      kind: "headline",
      x: hx,
      y: hy,
      width: hw,
      height: hh,
    });
  }

  // 2b. Speaker Name & Designation Box (on Quote & Q&A templates)
  if (template.isQuote) {
    const spkSc = (state.speakerScale ?? 100) / 100;
    let sx = Math.round(64 * scale) + (state.speakerX ?? 0);
    let sy = Math.round(h * 0.68) + (state.speakerY ?? 0);
    let sw = Math.round(460 * scale * spkSc);
    let sh = Math.round(160 * scale * spkSc);

    if (template.layout === "quote-halftone-arc") {
      const pW = Math.round(w * 0.48);
      const pX = w - pW - Math.round(32 * scale);
      sw = Math.round(pW * 0.88 * spkSc);
      sh = Math.round(118 * scale * spkSc);
      sx = pX + (pW - sw) / 2 + (state.speakerX ?? 0);
      sy = h - sh - Math.round(52 * scale) + (state.speakerY ?? 0);
    }

    boxes.push({
      id: "speaker",
      label: "নাম ও পদবি",
      kind: "speaker",
      x: sx,
      y: sy,
      width: sw,
      height: sh,
    });
  }

  // 3. Logo / Watermark Box
  if (isVisible("logo") && (state.logoImage || state.showDefaultWatermark)) {
    const sizeFactor = state.logoSize / 100;
    const lw = Math.round(240 * scale * sizeFactor);
    const lh = Math.round(78 * scale * sizeFactor);
    const lx = w - pad - lw + state.logoX;
    const ly = Math.round(36 * scale) + state.logoY;
    boxes.push({
      id: "logo",
      label: "লোগো",
      kind: "logo",
      x: lx,
      y: ly,
      width: lw,
      height: lh,
    });
  }

  // 4. Extra Image & Free-Text Layers
  for (const layer of state.layers) {
    if (!layer.visible || layer.locked) continue;
    if (layer.type === "extra-image") {
      const lw = layer.width ?? Math.round(320 * scale);
      const lh = layer.height ?? Math.round(lw * 0.75);
      const lx = layer.x ?? (w - lw) / 2;
      const ly = layer.y ?? (h - lh) / 2;
      boxes.push({
        id: layer.id,
        label: layer.name,
        kind: "extra-image",
        x: lx,
        y: ly,
        width: lw,
        height: lh,
      });
    } else if (layer.type === "free-text" && layer.text?.trim()) {
      const fSize = Math.round((layer.fontSize ?? 40) * scale);
      const estW = Math.max(Math.round(140 * scale), Math.round(layer.text.length * fSize * 0.56 + 44 * scale));
      const estH = Math.round(fSize * 1.45 + 24 * scale);
      const lx = (layer.x ?? w / 2 - estW / 2) - Math.round(20 * scale);
      const ly = (layer.y ?? h / 2) - Math.round(12 * scale);
      boxes.push({
        id: layer.id,
        label: layer.name,
        kind: "free-text",
        x: lx,
        y: ly,
        width: estW,
        height: estH,
      });
    }
  }

  return boxes;
}
