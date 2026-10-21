import Link from 'next/link';
import { Star, MessageSquare, ArrowRight } from 'lucide-react';

export default function CtaSection() {
  return (
    <section className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kartu Kiri: Survei */}
        <div className="bg-blue-700 rounded-2xl p-8 text-white relative overflow-hidden">
          <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center mb-6">
            <Star size={28} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold mb-3">
            Survei Kepuasan Triwulan 3 2026
          </h3>
          <p className="text-blue-100 mb-6 leading-relaxed">
            Bagikan pengalaman Anda dalam menerima layanan BKPSDM. Hanya
            butuh 3–5 menit.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/survei/isi"
              className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-50 transition"
            >
              Isi Survei Sekarang <ArrowRight size={18} />
            </Link>
            <Link
              href="/survei/hasil"
              className="inline-flex items-center gap-2 border-2 border-white text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-white/10 transition"
            >
              Lihat Hasil
            </Link>
          </div>
        </div>

        {/* Kartu Kanan: Pengaduan */}
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
          <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center mb-6">
            <MessageSquare size={28} className="text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold mb-3 text-gray-900">
            Punya Keluhan atau Masukan?
          </h3>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Sampaikan keluhan, saran, atau laporan terkait pelayanan BKPSDM
            secara anonim. Identitas Anda tidak akan diminta maupun
            disimpan.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/pengaduan/buat"
              className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-700 transition"
            >
              Buat Pengaduan <ArrowRight size={18} />
            </Link>
            <Link
              href="/pengaduan/cek"
              className="inline-flex items-center gap-2 border-2 border-blue-600 text-blue-600 font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-50 transition"
            >
              Cek Status Tiket
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}