"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { RobotPDFHero } from "@/components/robot-pdf-hero";
import { PDFDownload } from "@/components/pdf-download";
import { PDFProcessor } from "@/components/pdf-processor";
import { readPDFFile, splitPDFPages } from "@/lib/pdf-utils";
import type { AppState, PDFFile, PDFInfo } from "@/types";

/**
 * PDF 분할 서비스 - 단일 페이지
 * 드래그앤드롭 → Progress → 페이지별 Grid(썸네일+다운로드)
 */
export default function Home() {
  const [appState, setAppState] = useState<AppState>("upload");
  const [pdfInfo, setPdfInfo] = useState<PDFInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("PDF 파일을 읽는 중...");

  const processPDF = useCallback(async (file: PDFFile) => {
    setAppState("processing");
    setError(null);
    setProgress(0);
    setProgressMessage("PDF 파일을 읽는 중...");

    try {
      const pdfDoc = await readPDFFile(file.file);
      setProgressMessage("페이지를 분할하는 중...");

      const pages = await splitPDFPages(
        pdfDoc,
        file.name,
        (percent) => setProgress(percent)
      );

      setPdfInfo({
        fileName: file.name.replace(/\.pdf$/i, ""),
        totalPages: pages.length,
        pages,
      });
      setAppState("download");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "PDF 처리 중 오류가 발생했습니다."
      );
      setAppState("error");
    }
  }, []);

  const handleNewUpload = useCallback(() => {
    setPdfInfo(null);
    setError(null);
    setAppState("upload");
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setAppState("upload");
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col bg-background">
      <main className="flex flex-1 flex-col overflow-auto">
        <div
          className={`mx-auto flex w-full flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10 ${appState === "upload" ? "max-w-full" : "max-w-5xl"}`}
        >
          <div className="flex flex-1 flex-col gap-6">
          {appState === "upload" && (
            <RobotPDFHero onFileUpload={processPDF} />
          )}

          {appState === "processing" && (
            <PDFProcessor message={progressMessage} progress={progress} />
          )}

          {appState === "download" && pdfInfo && (
            <PDFDownload pdfInfo={pdfInfo} onNewUpload={handleNewUpload} />
          )}

          {appState === "error" && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
              <p className="font-medium text-destructive">{error}</p>
              <Button
                type="button"
                variant="outline"
                onClick={handleRetry}
                className="mt-4"
              >
                다시 시도
              </Button>
            </div>
          )}
          </div>
        </div>
      </main>
    </div>
  );
}
