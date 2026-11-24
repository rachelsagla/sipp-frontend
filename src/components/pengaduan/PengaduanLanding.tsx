// src/components/pengaduan/PengaduanLanding.tsx
import Link from 'next/link';
import { MessageSquarePlus, Search, ArrowRight } from 'lucide-react';

export default function PengaduanLanding() {
  return (
    <>
      <div className="text-center mb-12 pt-8">
        <h1 className="text-3xl font-bold text-primary-700 sm:text-4xl mb-4">
          Layanan Pengaduan
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Sampaikan keluhan, aspirasi, atau permintaan informasi Anda. Kami berkomitmen untuk memberikan pelayanan yang responsif dan transparan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Card 1: Kirim Pengaduan Baru */}
        <div className="bg-primary-700 rounded-2xl p-8 flex flex-col items-start shadow-lg">
          <div className="w-12 h-12 bg-white/20 text-white rounded-xl flex items-center justify-center mb-6">
            <MessageSquarePlus size={24} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            Kirim Pengaduan Baru
          </h2>
          <p className="text-primary-100 mb-8 text-sm leading-relaxed">
            Buat laporan baru terkait layanan, kepatuhan, atau informasi kepegawaian dengan mudah dan aman.
          </p>
          <Link
            href="/pengaduan/buat"
            className="mt-auto inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold rounded-xl text-primary-700 bg-white hover:bg-gray-100 transition-colors"
          >
            Buat Laporan
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Card 2: Cek Status Pengaduan */}
        <div className="bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] border border-gray-100 p-8 flex flex-col items-start">
          <div className="w-12 h-12 bg-primary-50 text-primary-700 rounded-xl flex items-center justify-center mb-6">
            <Search size={24} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Cek Status Pengaduan
          </h2>
          <p className="text-gray-500 mb-8 text-sm leading-relaxed">
            Masukkan kode tiket Anda untuk melihat status, balasan, dan berinteraksi lebih lanjut dengan tim kami.
          </p>
          <Link
            href="/pengaduan/cek"
            className="mt-auto inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold rounded-xl text-white bg-primary-700 hover:bg-primary-800 transition-colors"
          >
            Cek Status
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </>
  );
}