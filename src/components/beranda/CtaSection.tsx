"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import { Star, MessageSquare, ArrowRight } from "lucide-react";

export default function CtaSection() {
  const [periode, setPeriode] = useState<any>(null);

  useEffect(() => {
    api.get("/public/survei/periode-aktif")
      .then((res) => setPeriode(res.data.data))
      .catch(console.error);
  }, []);

  return (
    <div className="grid md:grid-cols-2 gap-6 my-8 container mx-auto px-4">
      {/* CARD SURVEI BIRU */}
      <div className="bg-[#1d4ed8] text-white p-8 rounded-2xl flex flex-col justify-between shadow-lg">
        <div>
          <div className="bg-white/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4"><Star size={24} /></div>
          <h3 className="text-2xl font-bold mb-2">
            Survei Kepuasan {periode ? periode.nama : "Masyarakat"}
          </h3>
          <p className="text-blue-100 mb-6">Bagikan pengalaman Anda dalam menerima layanan BKPSDM. Hanya butuh 3-5 menit.</p>
        </div>
        <div className="flex gap-3">
          {periode ? (
            <Link href="/survei" className="bg-white text-[#1d4ed8] px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-100 transition-colors">
              Isi Survei Sekarang <ArrowRight size={18} />
            </Link>
          ) : (
            <span className="bg-gray-400 text-white px-5 py-2.5 rounded-lg font-bold cursor-not-allowed">Survei Ditutup</span>
          )}
          <Link href="/hasil-survei" className="border border-white text-white px-5 py-2.5 rounded-lg font-bold hover:bg-white/10 transition-colors">Lihat Hasil</Link>
        </div>
      </div>

      {/* CARD PENGADUAN PUTIH */}
      <div className="bg-white border border-gray-100 p-8 rounded-2xl flex flex-col justify-between shadow-sm">
        <div>
          <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4"><MessageSquare size={24} /></div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Punya Keluhan atau Masukan?</h3>
          <p className="text-gray-500 mb-6">Sampaikan keluhan, saran, atau laporan terkait pelayanan BKPSDM secara anonim.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/pengaduan" className="bg-[#0088cc] text-white px-5 py-2.5 rounded-lg font-bold hover:bg-[#0077b3] transition-colors">Buat Pengaduan</Link>
          <Link href="/pengaduan" className="border border-[#0088cc] text-[#0088cc] px-5 py-2.5 rounded-lg font-bold hover:bg-blue-50 transition-colors">Cek Status Tiket</Link>
        </div>
      </div>
    </div>
  );
}