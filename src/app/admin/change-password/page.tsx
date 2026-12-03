// src/app/admin/change-password/page.tsx
'use client';

import ChangePasswordForm from '@/components/auth/ChangePasswordForm';
import { Lock, ShieldCheck, CheckCircle2, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function AdminChangePasswordPage() {
  const router = useRouter();
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Gagal logout:', error);
    } finally {
      router.push('/admin/login');
    }
  };

  return (
    <div className={`relative w-full overflow-hidden ${mustChangePassword ? 'h-screen' : 'h-[calc(100dvh-8rem)] rounded-3xl'}`}>

      {/* BACKGROUND (sama seperti halaman login) */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/gedung-bkpsdm.png"
          alt="Gedung BKPSDM Buleleng"
          fill
          priority
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20"></div>
      </div>

      <div className={`relative z-10 h-full w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 flex items-center justify-center gap-12 ${mustChangePassword ? 'lg:justify-between' : '2xl:justify-between'}`}>

        {/* LOGO + SIPP BKPSDM (pojok kiri atas, hanya tampil di layar besar) */}
        <div className={`${mustChangePassword ? 'hidden lg:inline-flex' : 'hidden 2xl:inline-flex'} absolute top-6 left-12 items-center gap-3 rounded-full bg-white/90 backdrop-blur-sm pl-2 pr-5 py-2 shadow-md`}>
          <Image
            src="/logo-bkpsdm.png"
            alt="Logo BKPSDM"
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
          <span className="text-sm font-bold text-gray-900 tracking-wide">SIPP BKPSDM</span>
        </div>

        {/* PANEL KIRI: KEAMANAN AKUN (hanya tampil di layar besar) */}
        <div className={`${mustChangePassword ? 'hidden lg:block' : 'hidden 2xl:block'} max-w-lg text-white`}>
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white mb-8 border border-white/20">
            <Lock size={28} />
          </div>
          <h2 className="text-4xl xl:text-5xl font-extrabold text-white mb-4 tracking-tight">Keamanan Akun</h2>
          <p className="text-white/80 text-base leading-relaxed mb-8 max-w-md">
            Pastikan akun Anda terlindungi dengan password yang kuat dan belum pernah digunakan di tempat lain.
          </p>
          <ul className="space-y-4">
            <li className="flex items-start gap-4 text-[15px] text-white">
              <CheckCircle2 size={20} className="text-primary-300 shrink-0 mt-0.5" />
              <span>Minimal 8 karakter</span>
            </li>
            <li className="flex items-start gap-4 text-[15px] text-white">
              <CheckCircle2 size={20} className="text-primary-300 shrink-0 mt-0.5" />
              <span>Gunakan kombinasi huruf besar & kecil</span>
            </li>
            <li className="flex items-start gap-4 text-[15px] text-white">
              <CheckCircle2 size={20} className="text-primary-300 shrink-0 mt-0.5" />
              <span>Tambahkan angka dan simbol</span>
            </li>
          </ul>
        </div>

        {/* KARTU KACA: FORM (KODE ASLI TIDAK DIUBAH) */}
        <div className="w-full max-w-md max-h-full overflow-y-auto bg-white/90 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl p-5 sm:p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight leading-tight">Pengaturan Akun</h1>
              <p className="text-gray-600 text-sm mt-0.5">
                {mustChangePassword
                  ? 'Anda wajib mengganti password sebelum melanjutkan.'
                  : 'Ganti password akun Anda secara berkala.'}
              </p>
            </div>
          </div>
          <p className={`${mustChangePassword ? 'lg:hidden' : '2xl:hidden'} text-gray-500 text-xs mb-4 leading-relaxed`}>
            Minimal 8 karakter, gunakan kombinasi huruf besar & kecil, serta tambahkan angka dan simbol.
          </p>
          <div className="[&_input]:text-gray-900 [&_input::placeholder]:text-gray-500 [&_label]:text-gray-700">
            <ChangePasswordForm
              redirectTo="/admin/dashboard"
              forceMode={mustChangePassword}
            />
          </div>

          {mustChangePassword && (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary-700 transition-colors"
            >
              <LogOut size={16} /> Keluar
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
