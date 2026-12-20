// src/components/survei/Recaptcha.tsx
"use client";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    grecaptcha?: any;
    onRecaptchaLoad?: () => void;
  }
}

type Props = {
  onVerify: (token: string | null) => void;
  resetKey?: number; // naikkan angka ini untuk me-reset centang (token hanya berlaku sekali pakai)
};

export default function Recaptcha({ onVerify, resetKey = 0 }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  useEffect(() => {
    if (!siteKey) return;
    onVerify(null); // widget baru dipasang, buang token lama

    const renderWidget = () => {
      if (!boxRef.current || widgetId.current !== null || !window.grecaptcha?.render) return;
      widgetId.current = window.grecaptcha.render(boxRef.current, {
        sitekey: siteKey,
        // layar sempit (< 304px): pakai versi ringkas supaya tidak terpotong
        size: (boxRef.current.parentElement?.clientWidth || window.innerWidth) < 304 ? "compact" : "normal",
        callback: (token: string) => onVerify(token),
        "expired-callback": () => onVerify(null),
        "error-callback": () => onVerify(null),
      });
    };

    if (window.grecaptcha?.render) {
      renderWidget();
    } else {
      window.onRecaptchaLoad = renderWidget;
      if (!document.getElementById("recaptcha-script")) {
        const s = document.createElement("script");
        s.id = "recaptcha-script";
        s.src = "https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit";
        s.async = true;
        s.defer = true;
        document.head.appendChild(s);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey]);

  useEffect(() => {
    if (resetKey > 0 && widgetId.current !== null) {
      window.grecaptcha?.reset(widgetId.current);
      onVerify(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  if (!siteKey) return null;
  return <div ref={boxRef} />;
}
