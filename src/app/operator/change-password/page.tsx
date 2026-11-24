// src/app/operator/change-password/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';
import { ShieldCheck } from 'lucide-react';

export default function OperatorChangePasswordPage() {
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Pengaturan Akun</h1>
        <p className="text-gray-500 text-sm mt-1">Kelola informasi dan keamanan kata sandi akun Anda.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-10">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
          <div className="w-12 h-12 bg-primary-50 text-primary-700 rounded-xl flex items-center justify-center shrink-0">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Ubah Kata Sandi</h2>
            <p className="text-sm text-gray-500 mt-0.5">Gunakan kombinasi huruf, angka, dan simbol untuk keamanan ekstra.</p>
          </div>
        </div>

        {/* forceMode=false karena ini ganti password sukarela */}
        <ChangePasswordForm redirectTo="/operator/change-password" forceMode={false} />
      </div>
    </div>
  );
}