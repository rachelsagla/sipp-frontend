// src/app/portal-aplikasi/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { getPortalPublic } from '@/lib/api/portal';
import { ExternalLink } from 'lucide-react';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Skeleton from '@/components/ui/Skeleton';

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
      
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          
          <div className="text-center mb-10">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Portal Aplikasi Kepegawaian
            </h1>
            <p className="text-gray-600 text-sm md:text-base">
              Akses cepat ke berbagai aplikasi kepegawaian di lingkungan BKPSDM Kabupaten Buleleng.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 flex items-start gap-4">
                  <Skeleton className="w-14 h-14 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : apps.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {apps.map((app) => (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all group flex items-start gap-4"
                >
                  {app.logo ? (
                    <img src={app.logo} alt={app.nama} className="w-14 h-14 object-contain rounded-lg border p-1 shrink-0 bg-gray-50" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-xl shrink-0">
                      {app.nama.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition truncate">{app.nama}</h3>
                      <ExternalLink size={16} className="text-gray-300 group-hover:text-primary-600 transition shrink-0" />
                    </div>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{app.deskripsi_singkat}</p>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
              <p className="text-gray-500">Belum ada aplikasi portal yang aktif.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}