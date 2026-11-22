// src\components\beranda\HeroSection.tsx
'use client';
import { useEffect, useRef, useState } from 'react';

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  // desclaimer yaa pliss baca 
  // Set false = Pakai Gambar (Hero-bg.jpg)
  // Set true = Pakai Video (Hero-bg.mp4 / Cloudinary)
  // =========================================================
  const GANTI_KE_VIDEO = true; 

  // 🆕 URL Video dari Cloudinary dengan optimasi otomatis (q_auto,f_auto)
  // Parameter ini bikin video otomatis kompres & ringan tanpa mengurangi kualitas visual.
  const CLOUDINARY_VIDEO_URL = "https://res.cloudinary.com/wn8d6bon/video/upload/q_auto,f_auto/v1795303606/Hero-bg_1.mp4";

  useEffect(() => {
    let rafId: number;    

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const scrollTop = window.scrollY;
        const windowHeight = window.innerHeight;
        
        const currentProgress = Math.min(Math.max(scrollTop / (windowHeight * 0.8), 0), 1);
        setProgress(currentProgress);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // --- RUMUS ANIMASI ---
  const paddingX = progress * 24; 
  const borderRadius = progress * 24; 
  const imageScale = 1 - (progress * 0.05); 
  const textOpacity = Math.max(1 - (progress * 2), 0);

  return (
    <div ref={containerRef} className="relative h-[150vh] bg-white">
      
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col">
        
        <div 
          className="w-full h-full relative will-change-transform"
          style={{
            paddingLeft: `${paddingX}px`,
            paddingRight: `${paddingX}px`,
            paddingTop: `${paddingX}px`, 
            borderRadius: `${borderRadius}px`,
            transition: 'padding 0.1s ease-out, border-radius 0.1s ease-out',
          }}
        >
          {/* BACKGROUND AREA */}
          <div 
            className="absolute inset-0 z-0 rounded-[inherit] overflow-hidden"
            style={{ 
              transform: `scale(${imageScale})`,
              transition: 'transform 0.1s ease-out',
            }}
          >
            {/* LOGIKA SWITCH: KALAU VARIABEL GANTI_KE_VIDEO TRUE, PAKAI VIDEO. KALAU FALSE, PAKAI GAMBAR */}
            {GANTI_KE_VIDEO ? (
              <video
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
                // 🆕 Poster tetap pakai file lokal sebagai fallback sebelum video loading
                poster="/hero-bg.jpg" 
              >
                {/* 🆕 Source diarahkan ke URL Cloudinary yang sudah dioptimasi */}
                <source src={CLOUDINARY_VIDEO_URL} type="video/mp4" />
                Browser Anda tidak mendukung video tag.
              </video>
            ) : (
              <div 
                className="w-full h-full bg-cover bg-no-repeat"
                style={{ 
                  backgroundImage: "url('/hero-bg.jpg')",
                  backgroundPosition: 'center 41%', 
                }}
              />
            )}
            
            {/* Overlay Gelap (Wajib ada biar teks putih kebaca) */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/60 to-slate-900/20"></div>
          </div>

          {/* TEKS HERO */}
          <div 
            className="relative z-10 container mx-auto px-6 md:px-12 h-full flex flex-col justify-center max-w-7xl"
            style={{ opacity: textOpacity, transition: 'opacity 0.1s ease-out' }}
          >
            <div className="max-w-2xl">
              <div className="w-16 h-1 bg-blue-500 mb-6 rounded-full"></div>
              <p className="text-sm md:text-base font-semibold text-blue-300 mb-3 tracking-widest uppercase">
                Portal Resmi BKPSDM Kabupaten Buleleng
              </p>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight drop-shadow-2xl">
                Sistem Informasi <br/>
                Pelayanan Publik
              </h1>
              <p className="text-base md:text-lg text-slate-200 leading-relaxed max-w-xl drop-shadow-md">
                Satu pintu informasi dan layanan administrasi kepegawaian untuk ASN dan masyarakat Kabupaten Buleleng.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}