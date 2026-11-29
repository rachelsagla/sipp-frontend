// src/app/admin/login/page.tsx
import Link from 'next/link';
import LoginForm from '@/components/admin/LoginForm';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 p-4 sm:p-8">

      {/* Container Utama */}
      <div className="w-full max-w-[1100px] bg-white rounded-3xl shadow-xl shadow-gray-300/60 border border-gray-200 overflow-hidden flex flex-col lg:flex-row lg:min-h-[650px]">

        {/* BAGIAN KIRI: FOTO */}
        <div className="relative w-full lg:w-1/2 h-64 sm:h-80 lg:h-auto bg-gray-200 overflow-hidden">
          <Image
            src="/gedung-bkpsdm.png"
            alt="Gedung BKPSDM Buleleng"
            fill
            priority
            // 👇 PERBAIKAN DI SINI 👇
            // Kita gunakan object-cover tapi atur fokusnya ke atas/tengah (object-[center_30%])
            // atau ganti ke object-contain kalau tidak mau terpotong sama sekali.
            className="object-cover object-[center_30%]" 
            sizes="(max-width: 1024px) 100vw, 50vw"
          />

          {/* Label brand (TETAP SEPERTI ASLIMU) */}
          <div className="absolute top-5 left-5 lg:top-6 lg:left-6 z-10 inline-flex items-center gap-2.5 rounded-full bg-white pl-1.5 pr-4 py-1.5 shadow-md">
            <Image
              src="/logo-bkpsdm.png"
              alt="Logo BKPSDM"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <span className="text-xs font-bold text-gray-900 tracking-wide">SIPP BKPSDM</span>
          </div>

          {/* Overlay Teks (TETAP SEPERTI ASLIMU) */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/90 via-slate-900/50 to-transparent pt-24 pb-6 px-6 lg:pb-10 lg:px-10 z-10">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-1.5">
              Portal SIPP
            </h1>
            <p className="text-white font-semibold text-base mb-3">
              BKPSDM Kabupaten Buleleng
            </p>
            <p className="hidden sm:block text-white/80 text-sm leading-relaxed max-w-sm">
              Sistem Informasi Pelayanan Publik. Silakan login menggunakan akun NIP Anda.
            </p>
          </div>
        </div>

        {/* BAGIAN KANAN: FORM LOGIN (100% TETAP SEPERTI ASLIMU) */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 sm:p-12 lg:p-16 bg-white">

          <div className="w-full max-w-[420px] mb-8">
            <span className="block h-1 w-10 rounded-full bg-primary-600 mb-5"></span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              Selamat Datang
            </h2>
            <p className="text-gray-500 text-sm">
              Silakan login untuk masuk ke dashboard
            </p>
          </div>

          <div className="w-full max-w-[420px]">
            <LoginForm />
          </div>

          <div className="mt-8 pt-6 w-full max-w-[420px] border-t border-gray-100">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Beranda
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}