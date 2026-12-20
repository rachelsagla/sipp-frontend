// src/hooks/useInView.ts
'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Mengembalikan true setiap kali elemen terlihat di layar,
 * dan false saat keluar layar. Dipakai supaya animasi bisa diputar ulang.
 */
export function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/** true kalau perangkat user mengaktifkan "reduce motion" */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }, []);
  return reduced;
}

/**
 * Menghitung naik dari 0 ke target saat active = true.
 * Saat active = false, nilai kembali ke 0 (siap diputar ulang).
 */
export function useCountUp(target: number, active: boolean, duration = 1500, disabled = false) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (disabled) {
      setValue(target);
      return;
    }
    if (!active) {
      setValue(0);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration, disabled]);

  return value;
}