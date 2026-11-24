// src/components/beranda/CtaSection.tsx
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
            <Link 
              href="/survei" 
              className="bg-white text-primary-700 w-full py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors shadow-sm"
            >
              Isi Survei Sekarang <ArrowRight size={18} />
            </Link>
          ) : (
            <span 
              className="bg-gray-400 text-white w-full py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 cursor-not-allowed"
            >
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
        
        <div className="flex gap-3">
          <Link 
            href="/pengaduan" 
            className="bg-primary-700 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-primary-800 transition-colors flex-1 text-center"
          >
            Buat Pengaduan
          </Link> 
          
          <Link 
            href="/pengaduan/cek" 
            className="border border-primary-700 text-primary-700 px-5 py-2.5 rounded-lg font-bold hover:bg-primary-50 transition-colors flex-1 text-center"
          >
            Cek Status Tiket
          </Link>
        </div>
      </div>

    </div>
  );
}