// src/app/admin/change-password/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';
import { KeyRound } from 'lucide-react';

export default function AdminChangePasswordPage() {
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);

  return (
    <div className="p-4 sm:p-6 w-full">
      <div className="max-w-md mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <KeyRound size={26} />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Ubah Password</h1>
          <p className="text-sm text-gray-500 mt-1">
            {mustChangePassword
              ? 'Anda wajib mengganti password sebelum melanjutkan.'
              : 'Ganti password akun Anda secara berkala.'}
          </p>
        </div>
        <ChangePasswordForm redirectTo="/admin/dashboard" forceMode={mustChangePassword} />
      </div>
    </div>
  );
}