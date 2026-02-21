"use client";

import { useCallback, useState } from "react";
import { DownloadIcon, UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PDFThumbnail } from "@/components/pdf-thumbnail";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdSenseDisplay } from "@/components/adsense-display";
import { downloadPDF } from "@/lib/pdf-utils";
import type { PDFInfo } from "@/types";

const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "";
const ADSENSE_AD_SLOT = process.env.NEXT_PUBLIC_ADSENSE_AD_SLOT ?? "";

interface PDFDownloadProps {
  pdfInfo: PDFInfo;
  onNewUpload?: () => void;
}

interface PendingDownload {
  blob: Blob;
  fileName: string;
}

/**
 * 분할된 페이지별 Grid - 썸네일 + 다운로드 버튼
 * 다운로드 클릭 시 애드센스 모달 표시 후 다운로드 진행
 */
export function PDFDownload({ pdfInfo, onNewUpload }: PDFDownloadProps) {
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [pendingDownload, setPendingDownload] = useState<PendingDownload | null>(null);

  const handleDownloadClick = useCallback((blob: Blob, fileName: string) => {
    setPendingDownload({ blob, fileName });
    setAdModalOpen(true);
  }, []);

  const handleConfirmDownload = useCallback(() => {
    if (pendingDownload) {
      downloadPDF(pendingDownload.blob, pendingDownload.fileName);
      setPendingDownload(null);
      setAdModalOpen(false);
    }
  }, [pendingDownload]);

  const handleModalOpenChange = useCallback((open: boolean) => {
    if (!open) setPendingDownload(null);
    setAdModalOpen(open);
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
              onClick={() => handleDownloadClick(page.blob, page.fileName)}
              aria-label={`페이지 ${page.pageNumber} 다운로드`}
            >
              <DownloadIcon className="size-4" />
              다운로드
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={adModalOpen} onOpenChange={handleModalOpenChange}>
        <DialogContent showClose={true}>
          <DialogHeader>
            <DialogTitle>다운로드</DialogTitle>
            <DialogDescription>
              아래 영역을 확인한 뒤 다운로드 버튼을 눌러 파일을 받으세요.
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-[120px] flex flex-col items-center justify-center py-4">
            {ADSENSE_CLIENT_ID && ADSENSE_AD_SLOT ? (
              <AdSenseDisplay
                clientId={ADSENSE_CLIENT_ID}
                slotId={ADSENSE_AD_SLOT}
                format="rectangle"
                className="min-h-[100px] w-full"
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                광고 영역 (애드센스 클라이언트 ID·광고 슬롯을 설정하면 표시됩니다)
              </p>
            )}
          </div>
          <DialogFooter>
            <Button onClick={handleConfirmDownload} className="gap-2">
              <DownloadIcon className="size-4" />
              다운로드 진행
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
