'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPortalPublic } from '@/lib/api/portal';
import { ExternalLink, ArrowRight } from 'lucide-react';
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
            <h2 className="text-2xl font-bold text-gray-900">Portal Aplikasi</h2>
            <p className="text-gray-500 mt-1">Akses cepat ke aplikasi kepegawaian.</p>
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
          <h2 className="text-2xl font-bold text-gray-900">Portal Aplikasi</h2>
          <p className="text-gray-500 mt-1">Akses cepat ke aplikasi kepegawaian.</p>
        </div>
        <Link href="/portal-aplikasi" className="text-blue-600 font-semibold flex items-center gap-1 hover:underline">
          Semua Aplikasi <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {apps.map((app) => (
          <a
            key={app.id}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-100 transition-all duration-200 group flex items-center gap-4"
          >
            {app.logo ? (
              <img 
                src={app.logo} 
                alt={app.nama} 
                className="w-16 h-16 object-cover rounded-xl shrink-0 shadow-sm" 
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 flex items-center justify-center font-bold text-2xl shrink-0 shadow-sm border border-blue-200/50">
                {app.nama.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition truncate">{app.nama}</h3>
                <ExternalLink size={16} className="text-gray-300 group-hover:text-blue-600 transition shrink-0" />
              </div>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{app.deskripsi_singkat}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}