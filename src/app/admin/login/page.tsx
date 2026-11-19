import Link from 'next/link';
import LoginForm from '@/components/admin/LoginForm';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f3f4f6] p-4 sm:p-8">
      
      {/* Container Utama */}
      <div className="w-full max-w-[1100px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col lg:flex-row min-h-[650px]">
        
        {/* BAGIAN KIRI: GAMBAR GEDUNG */}
        <div className="relative w-full lg:w-[70%] min-h-[300px] lg:min-h-full flex-1 bg-slate-200">
          <Image
            src="/gedung-bkpsdm.png"
            alt="Gedung BKPSDM Buleleng"
            fill
            priority
            className="object-cover object-center"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pt-24 pb-8 px-8 lg:px-10">
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-1">
              Portal SIPP
            </h1>
            <p className="text-white font-medium text-lg mb-3">
              BKPSDM Kabupaten Buleleng
            </p>
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              Sistem Informasi Pelayanan Publik. Silakan login menggunakan akun NIP Anda.
            </p>
          </div>
        </div>

        {/* BAGIAN KANAN: FORM LOGIN */}
        <div className="w-full lg:w-[50%] flex flex-col justify-center items-center p-8 sm:p-12 lg:p-16 relative bg-white">
          
          <div className="w-full max-w-[420px] mb-8 text-center lg:text-left">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              Selamat Datang
            </h2>
            <p className="text-slate-500 text-sm">
              Silakan login untuk masuk ke dashboard
            </p>
          </div>

          <div className="w-full max-w-[420px]">
            <LoginForm />
          </div>

          <div className="mt-10 w-full max-w-[420px] flex justify-center lg:justify-start">
            <Link 
              href="/" 
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft size={16} /> Kembali ke Beranda
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}