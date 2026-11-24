// src/components/beranda/PortalAplikasiSection.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPortalPublic } from '@/lib/api/portal';
import { ArrowUpRight } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';

export default function PortalAplikasiSection() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPortalPublic()
      .then((data) => {
        setApps(data?.slice(0, 4) || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Portal Aplikasi</h2>
            <p className="text-sm text-gray-500 mt-1">Akses cepat ke aplikasi kepegawaian.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white p-4 rounded-xl border border-gray-100 flex items-center gap-4">
              <Skeleton className="w-14 h-14 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (apps.length === 0) return null;

  return (
    // SECTION DENGAN POLA TITIK HALUS (DOT PATTERN)
    <section className="relative py-12 bg-slate-50/50">
      {/* Background Pola Titik */}
      <div className="absolute inset-0 z-0 bg-[url('https://transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
      
      <div className="container relative z-10 mx-auto px-4">
        
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Portal Aplikasi</h2>
            <p className="text-sm text-gray-500 mt-1">Akses cepat ke aplikasi kepegawaian.</p>
          </div>
          
          {/* TOMBOL "SEMUA APLIKASI" TETAP PAKAI ANIMASI UIVERSE */}
          <Link 
            href="/portal-aplikasi" 
            className="relative w-fit flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm text-gray-700 hover:text-white bg-white border border-gray-200 hover:border-primary-700 shadow-sm hover:shadow-none overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:rounded-xl group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-gray-700 group-hover:fill-white -left-[25%] group-hover:left-4 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" viewBox="0 0 24 24">
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
            </svg>
            
            <span className="relative z-10 px-2 -translate-x-1 group-hover:translate-x-1 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]">
              Semua Aplikasi
            </span>

            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-primary-700 rounded-full opacity-0 group-hover:w-[250px] group-hover:h-[250px] group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"></span>
            
            <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-gray-700 group-hover:fill-white right-4 group-hover:-right-[25%] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" viewBox="0 0 24 24">
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
            </svg>
          </Link>
        </div>

        {/* GRID CARD APLIKASI GAYA BARU (HORIZONTAL & GRADIENT HOVER) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {apps.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm hover:shadow-xl hover:shadow-primary-500/10 hover:border-primary-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-4 relative overflow-hidden"
            >
              {/* Efek Gradient Halus Saat Hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

              {/* Garis Aksen Kiri */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300"></div>

              {/* Logo Aplikasi */}
              {app.logo ? (
                <img 
                  src={app.logo} 
                  alt={app.nama} 
                  className="w-14 h-14 object-cover rounded-xl border border-gray-100 shrink-0 shadow-sm relative z-10 group-hover:scale-105 transition-transform duration-300" 
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-white border border-gray-200 text-primary-600 flex items-center justify-center font-bold text-xl shrink-0 shadow-sm relative z-10 group-hover:scale-105 transition-transform duration-300">
                  {app.nama.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Teks */}
              <div className="flex-1 min-w-0 relative z-10">
                <h3 className="font-bold text-gray-900 text-[15px] group-hover:text-primary-700 transition-colors truncate">
                  {app.nama}
                </h3>
                <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-snug">
                  {app.deskripsi_singkat}
                </p>
              </div>

              {/* Ikon Panah Keluar */}
              <div className="absolute top-3 right-3 text-gray-300 group-hover:text-primary-600 group-hover:bg-primary-50 group-hover:p-1 group-hover:rounded-md transition-all duration-300">
                <ArrowUpRight size={18} />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}