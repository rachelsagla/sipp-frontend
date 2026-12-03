// src/app/portal-aplikasi/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { getPortalPublic } from '@/lib/api/portal';
import { ExternalLink } from 'lucide-react';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Skeleton from '@/components/ui/Skeleton';

// Hanya untuk tampilan: ambil nama domain dari URL aplikasi
const getHost = (url?: string) => {
  try {
    return new URL(url || '').hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

export default function PortalAplikasiPublikPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPortalPublic()
      .then(setApps)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <TopBar />
      <Header />

      {/* 🆕 Standardisasi Container: py-8 md:py-12, padding x responsif */}
      <main className="min-h-screen bg-gray-50/50 py-8 md:py-12">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* BANNER */}
          <section className="rounded-3xl bg-primary-700 text-white px-6 py-8 md:px-10 md:py-10 mb-8 shadow-lg shadow-gray-300/60">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-2">
                  Portal Aplikasi Kepegawaian
                </h1>
                <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-2xl">
                  Akses cepat ke berbagai aplikasi kepegawaian di lingkungan BKPSDM Kabupaten Buleleng.
                </p>
              </div>

              {!loading && apps.length > 0 && (
                <div className="shrink-0 inline-flex items-baseline gap-2 self-start md:self-auto rounded-2xl bg-white px-5 py-3 text-primary-700">
                  <span className="text-3xl font-extrabold leading-none tabular-nums">{apps.length}</span>
                  <span className="text-sm font-semibold">aplikasi</span>
                </div>
              )}
            </div>
          </section>

          {loading ? (
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="w-32 sm:w-36 flex flex-col items-center">
                  <div className="flex flex-col items-center gap-4 w-full">
                    <Skeleton className="w-24 h-24 rounded-full shrink-0" />
                    <div className="w-full space-y-2.5 flex flex-col items-center">
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-1/2 mt-3" />
                </div>
              ))}
            </div>
          ) : apps.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
              {apps.map((app) => (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex flex-col items-center text-center w-32 sm:w-36 hover:-translate-y-2 transition-transform duration-500"
                >
                  <div className="flex flex-col items-center gap-4 flex-1 w-full">
                    {app.logo ? (
                      <img src={app.logo} alt={app.nama} className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-full border-4 border-white shadow-lg ring-1 ring-gray-200 shrink-0 bg-white group-hover:scale-110 group-hover:ring-4 group-hover:ring-primary-200 group-hover:shadow-xl transition-all duration-500" />
                    ) : (
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-primary-50 border-4 border-white ring-1 ring-gray-200 shadow-lg text-primary-600 flex items-center justify-center font-bold text-3xl shrink-0 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white group-hover:ring-4 group-hover:ring-primary-200 transition-all duration-500">
                        {app.nama.charAt(0)}
                      </div>
                    )}

                    <div className="w-full min-w-0">
                      <h3 className="font-bold text-base text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2 break-words">
                        {app.nama}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-500 leading-snug mt-1 line-clamp-2 break-words">
                        {app.deskripsi_singkat}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col items-center gap-1 w-full">
                    <span className="text-[11px] font-medium text-gray-400 truncate max-w-full">{getHost(app.url)}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 shrink-0 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
                      Buka
                      <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300 max-w-xl mx-auto">
              <p className="text-gray-500">Belum ada aplikasi portal yang aktif.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
