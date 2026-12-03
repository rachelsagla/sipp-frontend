// src/app/admin/login/page.tsx
import Link from 'next/link';
import LoginForm from '@/components/admin/LoginForm';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">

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
        {/* Overlay gelap, lebih pekat di kiri supaya teks mudah dibaca */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20"></div>
      </div>

      {/* ========================================================= */}
      {/* KONTEN: BRANDING (KIRI) + KARTU KACA (KANAN)              */}
      {/* ========================================================= */}
      <div className="relative z-10 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 flex items-center justify-center lg:justify-between gap-12">

        {/* LOGO + SIPP BKPSDM (pojok kiri atas, hanya tampil di layar besar) */}
        <div className="hidden lg:inline-flex absolute top-8 left-12 items-center gap-3 rounded-full bg-white/90 backdrop-blur-sm pl-2 pr-5 py-2 shadow-md">
          <Image
            src="/logo-bkpsdm.png"
            alt="Logo BKPSDM"
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
          <span className="text-sm font-bold text-gray-900 tracking-wide">SIPP BKPSDM</span>
        </div>

        {/* BRANDING KIRI (hanya tampil di layar besar) */}
        <div className="hidden lg:block max-w-lg text-white">
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight mb-4">
            BKPSDM <br /> Kabupaten Buleleng
          </h1>
          <p className="text-base text-white/80 leading-relaxed max-w-md">
            Masuk untuk mengelola informasi pelayanan, aplikasi, survei, dan pengaduan masyarakat.
          </p>
        </div>

        {/* KARTU KACA: FORM LOGIN (KODE ASLI TIDAK DIUBAH) */}
        <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10">

          <div className="w-full mb-6">
            <span className="block h-1 w-10 rounded-full bg-primary-600 mb-4"></span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              Selamat Datang
            </h2>
            <p className="text-gray-600 text-sm">
              Silakan login untuk masuk ke dashboard
            </p>
          </div>

          <div className="w-full">
            {/* KODE ASLI KAMU */}
            <LoginForm />
          </div>

          <div className="mt-6 pt-4 w-full border-t border-gray-200/70">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Beranda
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
