"use client";

import { useCallback } from "react";
import { DownloadIcon, UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PDFThumbnail } from "@/components/pdf-thumbnail";
import { downloadPDF } from "@/lib/pdf-utils";
import type { PDFInfo } from "@/types";

interface PDFDownloadProps {
  pdfInfo: PDFInfo;
  onNewUpload?: () => void;
}

/**
 * 분할된 페이지별 Grid - 썸네일 + 다운로드 버튼
 */
export function PDFDownload({ pdfInfo, onNewUpload }: PDFDownloadProps) {
  const handleDownload = useCallback((blob: Blob, fileName: string) => {
    downloadPDF(blob, fileName);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-medium truncate">
          {pdfInfo.fileName}.pdf ({pdfInfo.totalPages}페이지)
        </h2>
        {onNewUpload && (
          <Button variant="outline" size="sm" onClick={onNewUpload} className="gap-2 shrink-0">
            <UploadIcon className="size-4" />
            새 파일
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {pdfInfo.pages.map((page) => (
          <div
            key={page.pageNumber}
            className="flex flex-col items-center gap-3 rounded-lg border bg-card p-3 transition-shadow hover:shadow-md"
          >
            <PDFThumbnail blob={page.blob} alt={`페이지 ${page.pageNumber}`} width={140} />
            <p className="text-xs text-muted-foreground truncate w-full text-center">
              페이지 {page.pageNumber}
            </p>
            <Button
              variant="default"
              size="sm"
              className="w-full gap-2"
              onClick={() => handleDownload(page.blob, page.fileName)}
              aria-label={`페이지 ${page.pageNumber} 다운로드`}
            >
              <DownloadIcon className="size-4" />
              다운로드
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
