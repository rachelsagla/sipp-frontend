// src/app/operator/change-password/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';

export default function OperatorChangePasswordPage() {
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);

  return (
    <div className="w-full max-w-5xl flex flex-col h-[calc(100dvh-7rem)] lg:h-[calc(100dvh-8rem)]">
      <div className="mb-4 shrink-0">
        <h1 className="text-xl font-semibold text-gray-900">Pengaturan Akun</h1>
        <p className="text-gray-500 text-sm mt-1">Kelola informasi dan keamanan kata sandi akun Anda.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden grid lg:grid-cols-[19rem_minmax(0,1fr)] self-start max-h-full w-full">
        <div className="bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-200 p-6 lg:p-8">
          <h2 className="text-base font-semibold text-gray-900">Ubah Kata Sandi</h2>
          <p className="text-sm text-gray-500 mt-1">Gunakan kombinasi huruf, angka, dan simbol untuk keamanan ekstra.</p>

          <div className="hidden lg:block mt-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Sebaiknya</p>
            <ul className="mt-3 space-y-3 text-sm text-gray-600">
              <li className="flex gap-2"><span className="text-primary-700">•</span>Minimal 8 karakter</li>
              <li className="flex gap-2"><span className="text-primary-700">•</span>Campur huruf besar, kecil, angka, dan simbol</li>
              <li className="flex gap-2"><span className="text-primary-700">•</span>Tidak memakai tanggal lahir atau NIP</li>
              <li className="flex gap-2"><span className="text-primary-700">•</span>Berbeda dari kata sandi akun lain</li>
            </ul>
          </div>
        </div>

        <div className="p-6 lg:p-8 min-h-0 overflow-y-auto [&_input]:rounded-lg [&_input]:border-gray-200 [&_input]:text-gray-900 [&_input:focus]:border-primary-700 [&_label]:text-sm [&_label]:font-medium [&_label]:text-gray-800 [&_button[type=submit]]:rounded-lg [&_button[type=submit]]:bg-primary-700 [&_button[type=submit]]:text-white [&_button[type=submit]:hover]:bg-primary-800">
          {/* forceMode=false karena ini ganti password sukarela */}
          <ChangePasswordForm redirectTo="/operator/change-password" forceMode={false} />
        </div>
      </div>
    </div>
  );
}
  