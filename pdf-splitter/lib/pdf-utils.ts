/**
 * PDF 처리 유틸리티
 * Phase 3: 파일 검증 및 읽기
 * Phase 4~6: PDF 검증, 읽기, 분할, 다운로드
 */

import { PDFDocument } from "pdf-lib";
import type { PDFInfo, PDFPage } from "@/types";

/** 파일 크기 제한: 100MB */
const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;

/** 허용된 PDF MIME 타입 */
const PDF_MIME_TYPES = ["application/pdf"];

/** 허용된 PDF 확장자 */
const PDF_EXTENSIONS = [".pdf"];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * 업로드할 파일 검증 (Phase 3)
 * - 파일 확장자 검증 (.pdf)
 * - 파일 크기 검증 (100MB 제한)
 * - MIME 타입 검증 (application/pdf)
 */
export function validateUploadFile(file: File): FileValidationResult {
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!PDF_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: "PDF 파일만 업로드할 수 있습니다. (.pdf)",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `파일 크기는 100MB를 초과할 수 없습니다. (현재: ${(file.size / (1024 * 1024)).toFixed(1)}MB)`,
    };
  }

  if (!PDF_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "유효하지 않은 PDF 파일 형식입니다.",
    };
  }

  return { valid: true };
}

/**
 * File을 ArrayBuffer로 변환 (Phase 3)
 * FileReader API를 사용한 Promise 기반 비동기 처리
 */
export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error("파일 읽기에 실패했습니다."));
      }
    };
    reader.onerror = () => reject(new Error("파일 읽기 중 오류가 발생했습니다."));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Phase 4: PDF 파일 검증 (pdf-lib 파싱 시도)
 * - 파일 확장자, 크기 확인 후 pdf-lib로 파싱하여 유효성 검증
 */
export async function validatePDFFile(file: File): Promise<boolean> {
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!PDF_EXTENSIONS.includes(ext)) return false;
  if (file.size > MAX_FILE_SIZE_BYTES) return false;
  if (!PDF_MIME_TYPES.includes(file.type) && file.type !== "") return false;

  try {
    const buffer = await readFileAsArrayBuffer(file);
    await PDFDocument.load(buffer);
    return true;
  } catch {
    return false;
  }
}

/**
 * Phase 4: PDF 파일 읽기
 * FileReader로 ArrayBuffer를 읽고 pdf-lib으로 로드
 */
export async function readPDFFile(file: File): Promise<PDFDocument> {
  try {
    const buffer = await readFileAsArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(buffer);
    return pdfDoc;
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`PDF 파일을 읽을 수 없습니다: ${err.message}`);
    }
    throw new Error("PDF 파일을 읽는 중 오류가 발생했습니다.");
  }
}

/**
 * Phase 4: PDF 정보 추출
 * 총 페이지 수, 파일명을 포함한 PDFInfo 생성 (pages는 빈 배열)
 */
export function getPDFInfo(pdfDoc: PDFDocument, fileName: string): PDFInfo {
  const totalPages = pdfDoc.getPageCount();
  const baseName = fileName.replace(/\.pdf$/i, "");
  return {
    fileName: baseName,
    totalPages,
    pages: [],
  };
}

/**
 * Phase 5: PDF 페이지 분할
 * 각 페이지를 독립적인 PDF 파일로 분할
 * @param onProgress 진행률 콜백 (0~100)
 */
export async function splitPDFPages(
  pdfDoc: PDFDocument,
  fileName: string,
  onProgress?: (percent: number) => void
): Promise<PDFPage[]> {
  const totalPages = pdfDoc.getPageCount();
  const baseName = fileName.replace(/\.pdf$/i, "");
  const pages: PDFPage[] = [];

  for (let i = 0; i < totalPages; i++) {
    const newPdf = await PDFDocument.create();
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
    newPdf.addPage(copiedPage);
    const pdfBytes = await newPdf.save();
    const blob = new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
    const pageFileName = `${baseName}_page_${i + 1}.pdf`;
    pages.push({ pageNumber: i + 1, blob, fileName: pageFileName });

    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalPages) * 100));
    }
  }

  return pages;
}

/**
 * Phase 6: PDF 다운로드
 * Blob URL 생성 후 링크 클릭으로 다운로드, URL 정리
 */
export function downloadPDF(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
