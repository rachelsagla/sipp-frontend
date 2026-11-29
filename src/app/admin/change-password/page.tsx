// src/app/admin/change-password/page.tsx
'use client';

import ChangePasswordForm from '@/components/auth/ChangePasswordForm';
import { Lock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function AdminChangePasswordPage() {
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        
        {/* PANEL KIRI (BIRU GELAP) */}
        <div className="w-full md:w-[45%] bg-primary-800 p-8 md:p-12 flex flex-col relative overflow-hidden">
          <div className="absolute -top-16 -right-16 text-primary-700/30 opacity-40 pointer-events-none">
            <ShieldCheck size={280} strokeWidth={1.5} />
          </div>
          <div className="relative z-10 flex-1 flex flex-col justify-center">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white mb-10 border border-white/20">
              <Lock size={28} />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Keamanan Akun</h2>
            <p className="text-primary-100 text-[15px] leading-relaxed mb-10">
              Pastikan akun Anda terlindungi dengan password yang kuat dan belum pernah digunakan di tempat lain.
            </p>
            <ul className="space-y-5">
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
        </div>

        {/* PANEL KANAN (FORM) */}
        <div className="w-full md:w-[55%] p-8 md:p-12 lg:p-16 bg-white flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-xl font-bold text-gray-900">Pengaturan Akun</h1>
            <p className="text-gray-500 text-sm mt-1">
              {mustChangePassword 
                ? 'Anda wajib mengganti password sebelum melanjutkan.' 
                : 'Ganti password akun Anda secara berkala.'}
            </p>
          </div>
          
          <ChangePasswordForm 
            redirectTo="/admin/dashboard" 
            forceMode={mustChangePassword} 
          />
        </div>

      </div>
    </div>
  );
}