import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import mockPortal from '@/lib/mock/portal.json';

interface PortalApp {
  id: number;
  nama: string;
  logo_huruf: string;
  deskripsi_singkat: string;
  url: string;
}

export default function PortalAplikasiSection() {
  const apps = mockPortal as PortalApp[];

  return (
    <section className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">
          Portal Aplikasi Kepegawaian
        </h2>
        <Link
          href="/portal-aplikasi"
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
        >
          Lihat Semua <ArrowRight size={16} />
        </Link>
      </div>

      {/* Grid Kartu */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {apps.map((app) => (
          <a
            key={app.id}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3 hover:shadow-md hover:border-blue-200 transition-all"
          >
            {/* Logo Huruf */}
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg shrink-0">
              {app.logo_huruf}
            </div>

            {/* Teks */}
            <div className="min-w-0 flex-1">
              <p className="font-bold text-gray-900 text-sm">
                {app.nama}
              </p>
              <p className="text-xs text-gray-500 line-clamp-1">
                {app.deskripsi_singkat}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}