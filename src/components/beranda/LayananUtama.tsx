import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';
import mockLayanan from '@/lib/mock/layanan.json';

interface Layanan {
  id: number;
  judul: string;
  deskripsi: string;
}

export default function LayananUtama() {
  const layanan = mockLayanan as Layanan[];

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

      {/* Grid Kartu */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {layanan.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:border-blue-200 transition-all"
          >
            {/* Ikon */}
            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
              <FileText size={22} className="text-blue-600" />
            </div>

            {/* Judul */}
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {item.judul}
            </h3>

            {/* Deskripsi */}
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              {item.deskripsi}
            </p>

            {/* Link */}
            <Link
              href={`/informasi-pelayanan/${item.id}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
            >
              Lihat Detail <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}