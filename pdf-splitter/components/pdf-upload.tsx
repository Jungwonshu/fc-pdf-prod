"use client";

import { useCallback, useRef, useState } from "react";
import { FileUpIcon, UploadIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { validateUploadFile } from "@/lib/pdf-utils";
import { cn } from "@/lib/utils";
import type { PDFFile } from "@/types";

interface PDFUploadProps {
  onFileUpload: (file: PDFFile) => void;
}

export function PDFUpload({ onFileUpload }: PDFUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<PDFFile | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | null) => {
      setError(null);
      setSelectedFile(null);

      if (!file) return;

      const validation = validateUploadFile(file);
      if (!validation.valid) {
        setError(validation.error ?? "파일 검증에 실패했습니다.");
        return;
      }

      const pdfFile: PDFFile = {
        name: file.name,
        size: file.size,
        file,
      };
      setSelectedFile(pdfFile);
      onFileUpload(pdfFile);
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
    // 드래그가 자식 요소로 이동할 때는 leave가 발생하므로 확인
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
      if (files.length > 0) {
        handleFile(files[0]!);
      }
    },
    [handleFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files?.length) {
        handleFile(files[0]!);
      }
      e.target.value = "";
    },
    [handleFile]
  );

  const handleButtonClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <Card
      className={cn(
        "transition-colors duration-200",
        isDragging && "border-primary bg-primary/5"
      )}
    >
      <CardContent className="pt-6">
        <div
          role="button"
          tabIndex={0}
          aria-label="PDF 파일을 여기에 드래그하거나 클릭하여 선택하세요"
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleButtonClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleButtonClick();
            }
          }}
          className={cn(
            "flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-6 transition-colors sm:min-h-[200px] sm:gap-4 sm:p-8",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/50"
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
            className={cn(
              "size-12 text-muted-foreground transition-colors",
              isDragging && "text-primary"
            )}
          />
          <div className="text-center space-y-1">
            <p className="text-sm font-medium">
              {isDragging
                ? "여기에 놓으세요"
                : "PDF 파일을 드래그하거나 클릭하여 선택하세요"}
            </p>
            <p className="text-xs text-muted-foreground">
              PDF 파일만 지원 (최대 100MB)
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-h-[44px] min-w-[120px] gap-2 sm:min-h-[40px]"
            onClick={(e) => {
              e.stopPropagation();
              handleButtonClick();
            }}
          >
            <UploadIcon className="size-4" />
            파일 선택
          </Button>
          {selectedFile && (
            <p className="text-sm text-muted-foreground">
              선택된 파일: {selectedFile.name}
            </p>
          )}
        </div>

        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertTitle>업로드 불가</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
