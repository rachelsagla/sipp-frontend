'use client';

import { useAuthStore } from '@/store/authStore';
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';
import { ShieldCheck } from 'lucide-react';

export default function OperatorChangePasswordPage() {
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);

  return (
    // pt-2 (jarak atas tipis) biar gak kepotong navbar
    <div className="w-full pt-2">
      
      {/* HEADER JUDUL (Sama persis kayak Superadmin) */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Akun</h1>
        <p className="text-gray-500 text-sm mt-1">Lihat informasi profil dan kelola keamanan akun Anda.</p>
      </div>

      {/* CARD UTAMA */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden w-full">
        
        {/* TAB VISUAL (Garis biru) */}
        <div className="flex border-b border-gray-200">
          <div className="flex items-center gap-2 px-6 py-4 text-sm font-semibold border-b-2 border-blue-600 text-blue-600">
            <ShieldCheck size={18} /> Keamanan Password
          </div>
        </div>

        {/* ISI FORM */}
        <div className="p-6 md:p-8">
          
          {/* Judul Kecil */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Keamanan Password</h2>
          </div>

          {/* Wadah Form (Lebar maksimal 3xl, di tengah) */}
          <div className="max-w-3xl">
            {/* Alert Peringatan */}
            {mustChangePassword && (
              <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg text-sm">
                Anda wajib mengganti password sebelum melanjutkan.
              </div>
            )}

            {/* Form Asli Kamu (Langsung ditaruh sini, tanpa dibungkus kotak lagi) */}
            <ChangePasswordForm redirectTo="/operator/pengaduan" forceMode={mustChangePassword} />
          </div>

        </div>
      </div>
    </div>
  );
}