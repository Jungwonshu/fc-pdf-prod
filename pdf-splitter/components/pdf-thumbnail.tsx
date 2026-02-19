"use client";

import { useEffect, useRef, useState } from "react";
import { FileTextIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface PDFThumbnailProps {
  blob: Blob;
  alt?: string;
  width?: number;
  className?: string;
}

/**
 * PDF Blob을 썸네일 이미지로 렌더링 (pdfjs-dist 사용)
 */
export function PDFThumbnail({
  blob,
  alt = "PDF 페이지",
  width = 160,
  className,
}: PDFThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    let cancelled = false;

    const render = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        const version = (pdfjs as { version?: string }).version || "5.4.624";
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

        const arrayBuffer = await blob.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(1);

        if (cancelled) return;

        const viewport = page.getViewport({ scale: 1 });
        const scale = width / viewport.width;
        const scaledViewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        canvas.height = scaledViewport.height;
        canvas.width = scaledViewport.width;

        await page.render({
          canvasContext: context,
          canvas,
          viewport: scaledViewport,
        }).promise;

        if (!cancelled) setStatus("success");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [blob, width]);

  if (status === "error") {
    return (
      <div
        className={cn(
          "flex aspect-[3/4] items-center justify-center rounded-lg bg-muted",
          className
        )}
        style={{ width }}
      >
        <FileTextIcon className="size-10 text-muted-foreground" />
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div
        className={cn(
          "flex aspect-[3/4] animate-pulse items-center justify-center rounded-lg bg-muted",
          className
        )}
        style={{ width }}
      >
        <FileTextIcon className="size-8 text-muted-foreground/50" />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      title={alt}
      role="img"
      aria-label={alt}
      className={cn("rounded-lg border bg-white object-contain", className)}
      style={{ maxWidth: width }}
    />
  );
}
