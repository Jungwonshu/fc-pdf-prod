/**
 * PDF 분할 서비스 - 공통 타입 정의
 */

export type AppState = "upload" | "processing" | "download" | "error";

export interface PDFFile {
  name: string;
  size: number;
  file: File;
}

export interface PDFPage {
  pageNumber: number;
  blob: Blob;
  fileName: string;
}

export interface PDFInfo {
  fileName: string;
  totalPages: number;
  pages: PDFPage[];
}
