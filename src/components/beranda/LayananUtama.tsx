'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';
import { getLayananPublik } from '@/lib/api/layananPublik';
import Skeleton from '@/components/ui/Skeleton';

export default function LayananUtama() {
  const [layanan, setLayanan] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ambil data dari API publik
    getLayananPublik()
      .then((data) => {
        // Hanya ambil 3 data teratas untuk ditampilkan di Beranda
        setLayanan(data.slice(0, 3));
      })
      .catch((err) => console.error("Gagal load layanan beranda:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">
          Layanan Utama
        </h2>
        <Link
          href="/informasi-pelayanan"
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
        >
          Semua Layanan <ArrowRight size={16} />
        </Link>
      </div>

      {/* Grid Kartu / Skeleton Loading */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-50 p-6 flex flex-col">
              {/* Skeleton Ikon */}
              <Skeleton className="w-12 h-12 rounded-lg mb-4" />
              {/* Skeleton Judul */}
              <Skeleton className="h-6 w-3/4 mb-3" />
              {/* Skeleton Deskripsi */}
              <div className="space-y-2 mb-6 flex-1">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
              {/* Skeleton Link */}
              <Skeleton className="h-5 w-1/3 mt-auto" />
            </div>
          ))}
        </div>
      ) : layanan.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {layanan.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:border-blue-200 transition-all flex flex-col"
            >
              {/* Ikon */}
              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                <FileText size={22} className="text-blue-600" />
              </div>

              {/* Judul */}
              <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">
                {item.judul}
              </h3>

              {/* Deskripsi */}
              <p className="text-sm text-gray-600 leading-relaxed mb-4 line-clamp-2 flex-1">
                {item.deskripsi}
              </p>

              {/* Link */}
              <Link
                href={`/informasi-pelayanan/${item.id}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition mt-auto"
              >
                Lihat Detail <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 bg-white rounded-xl border">
          Belum ada layanan yang dipublikasikan.
        </div>
      )}
    </section>
  );
}