'use client';

import { useCallback, useRef, useState } from 'react';
import { FileUpIcon } from 'lucide-react';
import { InteractiveRobotSpline } from '@/components/ui/interactive-3d-robot';
import { validateUploadFile } from '@/lib/pdf-utils';
import { cn } from '@/lib/utils';
import type { PDFFile } from '@/types';

const ROBOT_SCENE_URL =
  'https://prod.spline.design/PyzDhpQ9E5f1E3MT/scene.splinecode';

interface RobotPDFHeroProps {
  onFileUpload: (file: PDFFile) => void;
}

/**
 * 3D 로봇 Whobee 히어로 + PDF 드래그앤드롭 존
 * 로봇 위에 PDF를 드롭하면 분할 처리 시작
 */
export function RobotPDFHero({ onFileUpload }: RobotPDFHeroProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | null) => {
      setError(null);
      if (!file) return;

      const validation = validateUploadFile(file);
      if (!validation.valid) {
        setError(validation.error ?? '파일 검증에 실패했습니다.');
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
      e.target.value = '';
    },
    [handleFile]
  );

  const handleClick = useCallback(() => inputRef.current?.click(), []);

  return (
    <div className="relative h-[calc(100vh-2rem)] min-h-[480px] w-full overflow-hidden rounded-xl">
      {/* 3D 로봇 배경 */}
      <InteractiveRobotSpline
        scene={ROBOT_SCENE_URL}
        className="absolute inset-0 z-0"
      />

      {/* 텍스트 오버레이 - 로봇 머리 위쪽에 배치 (pointer-events-none) */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-start px-4 pt-12 md:pt-16 lg:pt-20'
        )}
      >
        <div className="w-full max-w-2xl text-center text-white drop-shadow-lg">
          <h1 className="text-2xl font-bold md:text-3xl lg:text-4xl xl:text-5xl">
            PDF Robo Splitter
          </h1>
          <p className="mt-2 text-base text-white/90 md:text-lg">
            PDF를 로봇 위로 드래그하여 페이지별로 분할하세요
          </p>
        </div>
      </div>

      {/* PDF 드래그앤드롭 존 - 전체 영역 overlay */}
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
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        className={cn(
          'absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl transition-colors',
          isDragging
            ? 'bg-primary/30 backdrop-blur-sm'
            : 'bg-transparent hover:bg-black/10'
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

        {/* 드래그 중일 때 시각적 피드백 */}
        {isDragging && (
          <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-white/80 bg-white/10 px-12 py-8 backdrop-blur-md">
            <FileUpIcon className="size-16 text-white" />
            <p className="text-center text-xl font-semibold text-white">
              여기에 놓으세요
            </p>
          </div>
        )}

        {/* 에러 메시지 */}
        {error && (
          <div className="rounded-lg bg-destructive/90 px-6 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-sm">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
