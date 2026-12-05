"use client";

import { useEffect, useRef } from "react";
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

  useEffect(() => {
    let cancelled = false;
    const draw = async () => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      const previewState = createProjectFromTemplate(template, `preview-${template.slug}`, null, overrides);
      await renderPhotoCardToCanvas(canvas, previewState, template);
    };
    draw();
    // Re-draw once fonts finish loading
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) draw();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [template, overrides]);

  return (
    <canvas
      ref={canvasRef}
      width={template.width}
      height={template.height}
      className={`block h-auto w-full object-contain ${className}`}
    />
  );
}
