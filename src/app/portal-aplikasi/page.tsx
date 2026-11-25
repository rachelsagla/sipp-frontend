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

      <main className="min-h-screen bg-gray-50 py-10 md:py-14 px-4">
        <div className="container mx-auto max-w-5xl">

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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-gray-200">
                  <div className="flex items-start gap-4">
                    <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2.5">
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-1/2 mt-5" />
                </div>
              ))}
            </div>
          ) : apps.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {apps.map((app) => (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex flex-col h-full overflow-hidden bg-white p-5 rounded-2xl border border-gray-200 hover:border-primary-300 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                >
                  {/* Garis Aksen Kiri */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300"></div>

                  <div className="flex items-start gap-4 flex-1">
                    {app.logo ? (
                      <img src={app.logo} alt={app.nama} className="w-14 h-14 object-cover rounded-xl border border-gray-200 shrink-0 bg-white" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-2xl shrink-0 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                        {app.nama.charAt(0)}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base text-gray-900 group-hover:text-primary-600 transition-colors truncate">
                        {app.nama}
                      </h3>
                      <p className="text-sm text-gray-500 leading-snug mt-1 line-clamp-2">
                        {app.deskripsi_singkat}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-gray-400 truncate">{getHost(app.url)}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 shrink-0">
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
