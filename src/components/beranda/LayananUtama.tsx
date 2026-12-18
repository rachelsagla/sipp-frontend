// src/components/beranda/LayananUtama.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getLayananPublik } from '@/lib/api/layananPublik';
import Skeleton from '@/components/ui/Skeleton';

export default function LayananUtama() {
  const [layanan, setLayanan] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    getLayananPublik()
      .then((data) => setLayanan(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Gagal load layanan beranda:", err))
      .finally(() => setLoading(false));
  }, []);

  const CARD_WIDTH = 344;

  useEffect(() => {
    if (loading || layanan.length === 0 || isHovered) return;

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { current } = scrollRef;
        const maxScroll = current.scrollWidth - current.clientWidth;
        
        if (current.scrollLeft >= maxScroll - 10) {
          current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          current.scrollBy({ left: CARD_WIDTH, behavior: 'smooth' });
        }
      }
    }, 2700);

    return () => clearInterval(interval);
  }, [loading, layanan, isHovered]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      if (Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 5) {
        setActiveIndex(layanan.length - 1);
        return;
      }
      const index = Math.round(scrollLeft / CARD_WIDTH);
      setActiveIndex(index);
    }
  };

  const scrollTo = (index: number) => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      current.scrollTo({ left: index * CARD_WIDTH, behavior: 'smooth' });
    }
  };

  const scrollByDirection = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      const amount = direction === 'left' ? -CARD_WIDTH : CARD_WIDTH;
      current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <section className="container mx-auto px-4 py-12">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
            Layanan Utama
          </h2>
          <p className="text-gray-500 mt-2 text-sm font-medium">
            Akses cepat layanan kepegawaian.
          </p>
        </div>

        <div className="flex items-center gap-4">
          
          {/* TOMBOL UIVERSE "LIHAT SEMUA" (HITAM) */}
          <Link 
            href="/informasi-pelayanan" 
            className="relative flex items-center justify-center gap-1 px-6 py-2.5 rounded-full font-semibold text-sm text-slate-900 hover:text-white bg-transparent border-2 border-slate-200 hover:border-slate-900 shadow-[0_0_0_2px_theme(colors.slate.100)] hover:shadow-none overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:rounded-xl group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-slate-900 group-hover:fill-white -left-[25%] group-hover:left-3 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" viewBox="0 0 24 24">
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
            </svg>
            <span className="relative z-10 -translate-x-1 group-hover:translate-x-1 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]">
              Lihat Semua
            </span>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-slate-900 rounded-full opacity-0 group-hover:w-[250px] group-hover:h-[250px] group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"></span>
            <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-slate-900 group-hover:fill-white right-3 group-hover:-right-[25%] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" viewBox="0 0 24 24">
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
            </svg>
          </Link>

          {/* TOMBOL PANAH ANIMASI (MAJU SESUAI ARAH) */}
          <div className="hidden sm:flex items-center gap-2">
            
            {/* PANAH KIRI */}
            <button 
              onClick={() => scrollByDirection('left')} 
              className="relative w-10 h-10 rounded-full border-2 border-slate-200 hover:border-slate-900 bg-white flex items-center justify-center overflow-hidden transition-colors duration-300 group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-slate-600 group-hover:fill-slate-900 group-hover:-translate-x-8 transition-all duration-300 ease-in-out" viewBox="0 0 24 24" style={{ transform: 'rotate(180deg)' }}>
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
              </svg>
              <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-slate-600 translate-x-8 group-hover:fill-slate-900 group-hover:translate-x-0 transition-all duration-300 ease-in-out" viewBox="0 0 24 24" style={{ transform: 'rotate(180deg)' }}>
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
              </svg>
            </button>

            {/* PANAH KANAN */}
            <button 
              onClick={() => scrollByDirection('right')} 
              className="relative w-10 h-10 rounded-full border-2 border-slate-200 hover:border-slate-900 bg-white flex items-center justify-center overflow-hidden transition-colors duration-300 group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-slate-600 group-hover:fill-slate-900 group-hover:translate-x-8 transition-all duration-300 ease-in-out" viewBox="0 0 24 24">
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
              </svg>
              <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-slate-600 -translate-x-8 group-hover:fill-slate-900 group-hover:translate-x-0 transition-all duration-300 ease-in-out" viewBox="0 0 24 24">
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
              </svg>
            </button>
            
          </div>
        </div>
      </div>

      {/* CAROUSEL AREA */}
      <div className="relative w-full mb-6">
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="flex w-full overflow-x-auto gap-6 pb-8 pt-4 snap-x snap-mandatory scrollbar-hide"
        >
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="min-w-[320px] max-w-[320px] h-[400px] shrink-0 snap-start">
                <Skeleton className="w-full h-full rounded-2xl" />
              </div>
            ))
          ) : layanan.length > 0 ? (
            layanan.map((item, index) => (
              <div 
                key={`${item?.id}-${index}`} 
                className="min-w-[320px] max-w-[320px] shrink-0 snap-start"
              >
                <Link href={`/informasi-pelayanan/${item?.id}`} className="block w-full h-[400px] relative rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden">
                  
                  {/* TAMBAHKAN: Garis Aksen Kiri */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300 z-20"></div>
                  
                  {/* TAMBAHKAN: Gradien Halus Saat Hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"></div>

                  <div className="relative h-28 w-full bg-slate-800 z-10">
                    <Image 
                      src="/card-photos.jpeg" 
                      alt="Gedung BKPSDM" 
                      fill
                      sizes="320px"
                      className="object-cover blur-[2px] scale-105 opacity-70 group-hover:scale-110 transition-transform duration-500" 
                    />
                    <div className="absolute inset-0 bg-slate-900/30"></div>
                  </div>

                  <div className="absolute top-[84px] left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md border-[3px] border-white z-20 group-hover:scale-110 transition-transform overflow-hidden">
                    <Image 
                      src="/logo-bkpsdm.png" 
                      alt="Logo BKPSDM" 
                      width={48} 
                      height={48} 
                      className="w-full h-full object-contain p-1"
                    />
                  </div>

                  <div className="relative pt-10 px-6 pb-6 flex flex-col h-[272px] z-10">
                    <h3 className="text-[18px] font-bold text-gray-900 mb-2 line-clamp-2 leading-snug group-hover:text-primary-600 transition-colors text-center">
                      {item?.judul}
                    </h3>
                    
                    <p className="text-[13px] text-gray-500 text-left leading-relaxed line-clamp-5 mb-4 flex-1">
                      {item?.deskripsi}
                    </p>

                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-start gap-2 text-primary-600 font-bold text-sm">
                      <span>Lihat Detail</span>
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>

                </Link>
              </div>
            ))
          ) : (
            <div className="rounded-2xl text-center py-8 text-gray-500 w-full bg-white p-6 border border-gray-100">
              Belum ada layanan yang dipublikasikan.
            </div>
          )}
        </div>
      </div>

      {/* INDIKATOR DOTS & PANAH MOBILE */}
      {!loading && layanan.length > 0 && (
        <div className="flex items-center justify-center gap-4 mt-2">
          {/* Tombol Panah Kiri (Mobile) - Hover pakai Primary */}
          <button 
            onClick={() => scrollByDirection('left')} 
            className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:text-primary-600 hover:border-primary-600 transition-all sm:hidden"
          >
            <ArrowRight size={16} strokeWidth={2.5} style={{ transform: 'rotate(180deg)' }} />
          </button>

          {/* Titik Indikator (Dots) */}
          <div className="flex items-center gap-2">
            {layanan.map((_, index) => (
              <button
                key={index}
                onClick={() => scrollTo(index)}
                className={`rounded-full transition-all duration-300 ${
                  activeIndex === index 
                    ? 'w-6 h-1.5 bg-primary-600' // GANTI DARI bg-blue-600 KE bg-primary-600
                    : 'w-1.5 h-1.5 bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>

          {/* Tombol Panah Kanan (Mobile) - Hover pakai Primary */}
          <button 
            onClick={() => scrollByDirection('right')} 
            className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:text-primary-600 hover:border-primary-600 transition-all sm:hidden"
          >
            <ArrowRight size={16} strokeWidth={2.5} />
          </button>
        </div>
      )}
    </section>
  );
}