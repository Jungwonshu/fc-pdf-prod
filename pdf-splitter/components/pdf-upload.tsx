"use client";

import { useCallback, useRef, useState } from "react";
import { FileUpIcon } from "lucide-react";
import { validateUploadFile } from "@/lib/pdf-utils";
import { cn } from "@/lib/utils";
import type { PDFFile } from "@/types";

interface PDFUploadProps {
  onFileUpload: (file: PDFFile) => void;
}

/**
 * PDF 드래그앤드롭 업로드 - 심플한 전체 화면 드롭존
 */
export function PDFUpload({ onFileUpload }: PDFUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | null) => {
      setError(null);
      if (!file) return;

      const validation = validateUploadFile(file);
      if (!validation.valid) {
        setError(validation.error ?? "파일 검증에 실패했습니다.");
        return;
      }

      onFileUpload({
        name: file.name,
        size: file.size,
        file,
      });
    },
    [onFileUpload]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const { clientX, clientY } = e;
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) handleFile(files[0]!);
    },
    [handleFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files?.length) handleFile(files[0]!);
      e.target.value = "";
    },
    [handleFile]
  );

  const handleClick = useCallback(() => inputRef.current?.click(), []);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="PDF 파일을 여기에 드래그하거나 클릭하여 선택하세요"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        "flex min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 transition-colors",
        isDragging
          ? "border-primary bg-primary/10"
          : "border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/30"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileSelect}
        className="hidden"
        aria-hidden="true"
      />
      <FileUpIcon
        className={cn("size-16 text-muted-foreground transition-colors", isDragging && "text-primary")}
      />
      <p className="text-center text-lg font-medium text-foreground">
        {isDragging ? "여기에 놓으세요" : "PDF를 드래그하거나 클릭하여 선택하세요"}
      </p>
      <p className="text-sm text-muted-foreground">최대 100MB</p>
      {error && (
        <p className="rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
