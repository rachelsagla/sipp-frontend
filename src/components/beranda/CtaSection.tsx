// src/components/beranda/CtaSection.tsx
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { Star, MessageSquare } from "lucide-react";
import AnimatedButton from '@/components/ui/AnimatedButton';

export default function CtaSection() {
  const [periode, setPeriode] = useState<any>(null);

  useEffect(() => {
    api.get("/public/survei/periode-aktif")
      .then((res) => setPeriode(res.data.data))
      .catch(console.error);
  }, []);

  return (
    <div className="grid md:grid-cols-2 gap-6 my-8 container mx-auto px-4">
      
      {/* CARD SURVEI */}
      <div className="bg-primary-700 text-white p-8 rounded-2xl flex flex-col justify-between shadow-lg">
        <div>
          <div className="bg-white/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <Star size={24} />
          </div>
          <h3 className="text-2xl font-bold mb-2">
            Survei Kepuasan {periode ? periode.nama : "Masyarakat"}
          </h3>
          <p className="text-primary-100 mb-6">
            Bagikan pengalaman Anda dalam menerima layanan BKPSDM. Hanya butuh 3-5 menit.
          </p>
        </div>
        
        <div className="w-full mt-auto">
          {periode ? (
            /* 
              KUNCI PERBAIKAN: 
              Gunakan varian 'solid' tapi paksa background putih.
              Lingkaran animasinya akan berwarna putih.
              Teks dibuat biru (primary-700) agar tetap terbaca saat lingkaran putih membesar.
            */
            <AnimatedButton 
              href="/survei" 
              variant="solid"
              className="w-full !bg-white !border-white !text-primary-700 hover:!text-primary-700"
            >
              Isi Survei Sekarang
            </AnimatedButton>
          ) : (
            <span className="bg-gray-400 text-white w-full py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 cursor-not-allowed">
              Survei Sedang Ditutup
            </span>
          )}
        </div>
      </div>

      {/* CARD PENGADUAN */}
      <div className="bg-white border border-gray-100 p-8 rounded-2xl flex flex-col justify-between shadow-sm">
        <div>
          <div className="bg-primary-50 text-primary-700 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <MessageSquare size={24} />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Punya Keluhan atau Masukan?
          </h3>
          <p className="text-gray-500 mb-6">
            Sampaikan keluhan, saran, atau laporan terkait pelayanan BKPSDM secara anonim.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Tombol Buat Pengaduan (Solid Primary) */}
          <div className="flex-1">
            <AnimatedButton 
              href="/pengaduan" 
              variant="solid"
              className="w-full"
            >
              Buat Pengaduan
            </AnimatedButton>
          </div>
          
          {/* Tombol Cek Status (Outline Primary) */}
          <div className="flex-1">
            <AnimatedButton 
              href="/pengaduan/cek" 
              variant="outline"
              className="w-full"
            >
              Cek Status Tiket
            </AnimatedButton>
          </div>
        </div>
      </div>

    </div>
  );
}