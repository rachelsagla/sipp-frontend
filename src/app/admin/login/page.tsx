// src/app/admin/login/page.tsx
import Link from 'next/link';
import LoginForm from '@/components/admin/LoginForm';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  return (
    // Gunakan h-screen + overflow-hidden biar kunci layar
    <div className="relative h-screen w-full flex items-center justify-center p-3 sm:p-4 lg:p-6 overflow-hidden">
      
      {/* ========================================================= */}
      {/* BACKGROUND FULL SCREEN (Gambar Gedung)                    */}
      {/* ========================================================= */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/gedung-bkpsdm.png"
          alt="Gedung BKPSDM Buleleng"
          fill
          priority
          className="object-cover object-[center_30%]"
        />
        {/* Overlay gelap tipis */}
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* ========================================================= */}
      {/* CARD PUTIH UTAMA (Split Screen)                           */}
      {/* ========================================================= */}
      <div className="relative z-10 w-full max-w-[1000px] bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col lg:flex-row lg:h-[90vh] max-h-[650px]">
        
        {/* ========================================================= */}
        {/* BAGIAN KIRI: FORM LOGIN (100% KODE ASLIMU)                */}
        {/* ========================================================= */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-8 lg:p-12 order-2 lg:order-1 overflow-y-auto">
          
          <div className="w-full max-w-[360px] mb-6">
            <span className="block h-1 w-10 rounded-full bg-primary-600 mb-4"></span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              Selamat Datang
            </h2>
            <p className="text-gray-500 text-sm">
              Silakan login untuk masuk ke dashboard
            </p>
          </div>

          <div className="w-full max-w-[360px]">
            {/* 🔥 KODE ASLI KAMU 🔥 */}
            <LoginForm />
          </div>

          <div className="mt-6 pt-4 w-full max-w-[360px] border-t border-gray-100">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Beranda
            </Link>
          </div>
        </div>

        {/* ========================================================= */}
        {/* BAGIAN KANAN: GAMBAR DENGAN BINGKAI PUTIH                 */}
        {/* ========================================================= */}
        <div className="w-full lg:w-1/2 p-3 sm:p-4 order-1 lg:order-2 h-48 sm:h-64 lg:h-auto">
          
          <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-inner">
            
            <Image
              src="/gedung-bkpsdm.png"
              alt="Gedung BKPSDM Buleleng"
              fill
              className="object-cover object-[center_30%]"
            />

            {/* Overlay Label Brand */}
            <div className="absolute top-4 right-4 z-10 inline-flex items-center gap-2.5 rounded-full bg-white/90 backdrop-blur-sm pl-1.5 pr-3 py-1 shadow-md">
              <Image
                src="/logo-bkpsdm.png"
                alt="Logo BKPSDM"
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
              />
              <span className="text-[10px] font-bold text-gray-900 tracking-wide">SIPP BKPSDM</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}