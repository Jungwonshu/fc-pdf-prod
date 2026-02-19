"use client";

import { useCallback, useState } from "react";
import { PDFUpload } from "@/components/pdf-upload";
import { PDFDownload } from "@/components/pdf-download";
import { PDFProcessor } from "@/components/pdf-processor";
import {
  readPDFFile,
  splitPDFPages,
} from "@/lib/pdf-utils";
import type { AppState, PDFFile, PDFInfo } from "@/types";

/**
 * 메인 페이지 - PDF 분할 서비스
 * Phase 7: 상태 관리 및 화면 전환 통합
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

      const baseName = file.name.replace(/\.pdf$/i, "");
      setPdfInfo({
        fileName: baseName,
        totalPages: pages.length,
        pages,
      });
      setAppState("download");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "PDF 처리 중 오류가 발생했습니다.";
      setError(message);
      setAppState("error");
    }
  }, []);

  const handleFileUpload = useCallback(
    (file: PDFFile) => {
      processPDF(file);
    },
    [processPDF]
  );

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
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8 text-center sm:mb-12">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            PDF 페이지 분할 서비스
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            PDF 파일의 각 페이지를 독립적인 파일로 분할하여 다운로드하세요
          </p>
        </header>

        <main className="space-y-6">
          {appState === "upload" && (
            <section aria-label="PDF 업로드 영역">
              <PDFUpload onFileUpload={handleFileUpload} />
            </section>
          )}

          {appState === "processing" && (
            <section aria-label="처리 중">
              <PDFProcessor message={progressMessage} progress={progress} />
            </section>
          )}

          {appState === "download" && pdfInfo && (
            <section aria-label="다운로드 영역">
              <PDFDownload pdfInfo={pdfInfo} onNewUpload={handleNewUpload} />
            </section>
          )}

          {appState === "error" && (
            <section
              aria-label="오류"
              className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center"
            >
              <p className="text-destructive font-medium">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 min-h-[44px] rounded-md border border-destructive/50 bg-background px-4 py-2 text-sm font-medium hover:bg-muted"
                aria-label="다시 시도"
              >
                다시 시도
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
