"use client";

import { useEffect, useRef } from "react";

const ADSENSE_SCRIPT_URL = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

interface AdSenseDisplayProps {
  /** AdSense 클라이언트 ID (예: ca-pub-XXXXXXXXXXXXXXXX) */
  clientId: string;
  /** 광고 슬롯 ID (AdSense 관리자에서 생성한 디스플레이 광고 단위) */
  slotId?: string;
  /** 광고 포맷 (auto | rectangle | horizontal | vertical) */
  format?: "auto" | "rectangle" | "horizontal" | "vertical";
  /** 반응형 스타일 */
  className?: string;
}

/**
 * 구글 애드센스 디스플레이 광고 한 단위
 * clientId와 slotId가 있을 때만 광고를 렌더링합니다.
 */
export function AdSenseDisplay({
  clientId,
  slotId,
  format = "auto",
  className,
}: AdSenseDisplayProps) {
  const adRef = useRef<HTMLModElement | null>(null);
  const pushed = useRef(false);

  useEffect(() => {
    if (!clientId || !slotId) return;
    if (pushed.current) return;

    const el = adRef.current;
    if (!el) return;

    // 스크립트 로드 여부 확인 후 push
    const runPush = () => {
      if (pushed.current) return;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushed.current = true;
      } catch {
        // ignore
      }
    };

    if (typeof window !== "undefined" && "adsbygoogle" in window) {
      runPush();
      return;
    }

    const script = document.createElement("script");
    script.src = `${ADSENSE_SCRIPT_URL}?client=${clientId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = runPush;
    document.head.appendChild(script);

    return () => {
      // cleanup not required for AdSense
    };
  }, [clientId, slotId]);

  if (!clientId || !slotId) return null;

  return (
    <div className={className}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
