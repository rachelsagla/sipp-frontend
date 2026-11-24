// src/components/beranda/PortalAplikasiSection.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPortalPublic } from '@/lib/api/portal';
import { ExternalLink } from 'lucide-react';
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
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">Portal Aplikasi</h2>
            <p className="text-sm text-gray-500 mt-1">Akses cepat ke aplikasi kepegawaian.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white p-5 rounded-xl border border-gray-100 flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (apps.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">Portal Aplikasi</h2>
          <p className="text-sm text-gray-500 mt-1">Akses cepat ke aplikasi kepegawaian.</p>
        </div>
        
        {/* TOMBOL UIVERSE UNTUK "SEMUA APLIKASI" */}
        <Link 
          href="/portal-aplikasi" 
          className="relative flex items-center justify-center gap-2 px-5 py-2 rounded-full font-semibold text-sm text-gray-900 hover:text-white bg-transparent border-2 border-gray-200 hover:border-primary-700 shadow-[0_0_0_2px_theme(colors.gray.100)] hover:shadow-none overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:rounded-xl group"
        >
          {/* Panah Kiri (Masuk) - Diberi jarak px-2 */}
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-gray-900 group-hover:fill-white -left-[25%] group-hover:left-4 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" viewBox="0 0 24 24">
            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
          </svg>
          
          {/* Teks - Diberi padding kiri kanan agar tidak mepet */}
          <span className="relative z-10 px-2 -translate-x-1 group-hover:translate-x-1 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]">
            Semua Aplikasi
          </span>

          {/* Lingkaran Background (Animasi) */}
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-primary-700 rounded-full opacity-0 group-hover:w-[250px] group-hover:h-[250px] group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"></span>
          
          {/* Panah Kanan (Keluar) - Diberi jarak right-4 */}
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-4 h-4 fill-gray-900 group-hover:fill-white right-4 group-hover:-right-[25%] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" viewBox="0 0 24 24">
            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
          </svg>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {apps.map((app) => (
          <a
            key={app.id}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-primary-100 transition-all duration-200 group flex items-center gap-4"
          >
            {app.logo ? (
              <img 
                src={app.logo} 
                alt={app.nama} 
                className="w-16 h-16 object-cover rounded-xl shrink-0 shadow-sm" 
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary-50 to-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl shrink-0 shadow-sm border border-primary-200/50">
                {app.nama.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition truncate">{app.nama}</h3>
                <ExternalLink size={16} className="text-gray-300 group-hover:text-primary-600 transition shrink-0" />
              </div>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{app.deskripsi_singkat}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}