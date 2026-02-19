"use client";

import { useCallback } from "react";
import { DownloadIcon, FileTextIcon, UploadIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { downloadPDF } from "@/lib/pdf-utils";
import type { PDFInfo } from "@/types";

interface PDFDownloadProps {
  pdfInfo: PDFInfo;
  onNewUpload?: () => void;
}

/**
 * Phase 6: PDF 다운로드 컴포넌트
 * 분할된 페이지별 개별 다운로드 버튼
 */
export function PDFDownload({ pdfInfo, onNewUpload }: PDFDownloadProps) {
  const handleDownload = useCallback(
    (blob: Blob, fileName: string) => {
      downloadPDF(blob, fileName);
    },
    []
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 space-y-0 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <FileTextIcon className="size-5 shrink-0" />
          <span className="truncate">{pdfInfo.fileName}.pdf</span>
          <span className="shrink-0">({pdfInfo.totalPages}페이지)</span>
        </CardTitle>
        {onNewUpload && (
          <Button variant="outline" size="sm" onClick={onNewUpload} className="gap-1">
            <UploadIcon className="size-4" />
            새 파일 업로드
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {pdfInfo.pages.map((page) => (
            <Card
              key={page.pageNumber}
              className="overflow-hidden transition-shadow hover:shadow-md"
            >
              <CardContent className="flex flex-col items-center gap-3 p-4">
                <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                  <FileTextIcon className="size-6 text-muted-foreground" />
                </div>
                <div className="w-full min-w-0 text-center">
                  <p className="truncate text-xs text-muted-foreground" title={page.fileName}>
                    {page.fileName}
                  </p>
                  <p className="text-sm font-medium">페이지 {page.pageNumber}</p>
                </div>
                <Button
                  variant="default"
                  size="sm"
                  className="min-h-[44px] w-full gap-2 sm:min-h-[32px]"
                  onClick={() => handleDownload(page.blob, page.fileName)}
                  aria-label={`페이지 ${page.pageNumber} 다운로드 - ${page.fileName}`}
                >
                  <DownloadIcon className="size-4" />
                  다운로드
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
