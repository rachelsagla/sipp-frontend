// src/components/beranda/HeroSection.tsx
'use client';
import { useEffect, useRef, useState } from 'react';

interface HeroSectionProps {
  runningText?: string;
  runningTextAktif?: boolean;
}

export default function HeroSection({ runningText, runningTextAktif = true }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
//buat ganti vidio atau gambar 
  const GANTI_KE_VIDEO = true; 
//yang betul link pertama 
 //const CLOUDINARY_VIDEO_URL = "https://res.cloudinary.com/wn8d6bon/video/upload/q_auto,f_auto/v1795303606/Hero-bg_1.mp4";
 //const CLOUDINARY_VIDEO_URL = "https://res.cloudinary.com/izlxajph/video/upload/v1796872726/DJI_0021_1.mp4";
   const CLOUDINARY_VIDEO_URL = "https://res.cloudinary.com/izlxajph/video/upload/v1796875302/footage_cinamatic_bkpsdm.mp4";

  //link mingyu semua di bawah ini 
  //const CLOUDINARY_VIDEO_URL =  "https://res.cloudinary.com/izlxajph/video/upload/v1796193283/WhatsApp_Video_2026-12-02_at_14.32.24.mp4"
 //const CLOUDINARY_VIDEO_URL = "https://res.cloudinary.com/izlxajph/video/upload/v1796193424/WhatsApp_Video_2026-12-02_at_14.34.10.mp4"
  //const CLOUDINARY_VIDEO_URL = "https://res.cloudinary.com/izlxajph/video/upload/v1796195663/WhatsApp_Video_2026-12-02_at_15.13.50.mp4"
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
            {GANTI_KE_VIDEO ? (
              <video autoPlay muted loop playsInline className="w-full h-full object-cover" poster="/hero-bg.jpg">
                <source src={CLOUDINARY_VIDEO_URL} type="video/mp4" />
              </video>
            ) : (
              <div className="w-full h-full bg-cover bg-no-repeat" style={{ backgroundImage: "url('/hero-bg.jpg')", backgroundPosition: 'center 41%' }} />
            )}
            
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/20"></div>
          </div>

          {/* TEKS HERO */}
          <div 
            className="relative z-10 container mx-auto px-6 md:px-12 h-full flex flex-col justify-center max-w-7xl"
            style={{ opacity: textOpacity, transition: 'opacity 0.1s ease-out' }}
          >
            <div className="max-w-2xl">
              {/* <div className="w-16 h-1 bg-primary-500 mb-6 rounded-full"></div> */}
              <p className="text-sm md:text-base font-semibold text-primary-300 mb-3 tracking-widest uppercase">
                Portal Resmi BKPSDM Kabupaten Buleleng
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight drop-shadow-2xl">
                Sistem Informasi <br/>
                Pelayanan Publik
              </h1>
              <p className="text-sm md:text-base text-primary-100 leading-relaxed max-w-xl drop-shadow-md">
                Satu pintu informasi dan layanan administrasi kepegawaian untuk ASN dan masyarakat Kabupaten Buleleng.
              </p>

           
              {/* RUNNING TEXT DINAMIS DARI API*/}
              {runningTextAktif && runningText && runningText.trim() !== '' && (
                <div className="relative w-full max-w-lg mt-8 overflow-hidden flex items-center">
                  {/* Gradient Fade Kiri */}
                  <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-black/50 to-transparent z-10 pointer-events-none"></div>
                  
                  {/* Teks Berjalan */}
                  <div className="flex whitespace-nowrap animate-marquee">
                    {/* Tampilkan teks dari admin, di-ulang biar seamless */}
                    <span className="text-xs md:text-sm font-medium tracking-widest text-amber-400/90 pr-12">
                      {runningText} • 
                    </span>
                    <span className="text-xs md:text-sm font-medium tracking-widest text-amber-400/90 pr-12">
                      {runningText} • 
                    </span>
                  </div>

                  {/* Gradient Fade Kanan */}
                  <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-black/50 to-transparent z-10 pointer-events-none"></div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}