"use client";

import { useEffect, useRef, useState } from "react";
import { renderPhotoCardToCanvas } from "@/lib/canvasRenderer";
import { createProjectFromTemplate } from "@/lib/projectFactory";
import type { PhotoCardState, TemplateDefinition } from "@/types/photocard";

interface Props {
  template: TemplateDefinition;
  overrides?: Partial<PhotoCardState>;
  className?: string;
}

export function TemplatePreviewCanvas({ template, overrides, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inView, setInView] = useState(false);

  // Lazy-render only when scrolled near the viewport so 1,000+ templates stay 60 FPS
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    const draw = async () => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      const previewState = createProjectFromTemplate(template, `preview-${template.slug}`, null, overrides);
      await renderPhotoCardToCanvas(canvas, previewState, template);
    };
    draw();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) draw();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [inView, template, overrides]);

  return (
    <canvas
      ref={canvasRef}
      width={template.width}
      height={template.height}
      style={{ backgroundColor: template.colors.primaryBg }}
      className={`block h-auto w-full object-contain ${className}`}
    />
  );
}
