"use client";

import { Loader2Icon } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface PDFProcessorProps {
  message?: string;
  progress?: number;
}

/**
 * Phase 8: PDF 처리 상태 컴포넌트
 * 로딩 인디케이터 및 진행률 표시
 */
export function PDFProcessor({
  message = "PDF 파일을 처리하는 중...",
  progress,
}: PDFProcessorProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-6 rounded-lg border border-dashed py-16 px-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2Icon className="size-12 animate-spin text-primary" aria-hidden="true" />
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium text-foreground">{message}</p>
        {progress !== undefined && (
          <div className="w-64 space-y-1">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground">{progress}%</p>
          </div>
        )}
      </div>
    </div>
  );
}
