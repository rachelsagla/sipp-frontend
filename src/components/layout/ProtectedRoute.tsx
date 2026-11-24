// src/components/layout/ProtectedRoute.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast'; // Tetap pakai react-hot-toast karena biasanya dipanggil di luar komponen visual
import { useAuthStore } from '@/store/authStore';

export default function ProtectedRoute({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode, 
  allowedRoles: string[] 
}) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      // Ambil state dari Zustand
      const { user, token } = useAuthStore.getState();

      // Jika belum ada token, baru tendang ke login
      if (!token) {
        toast.error('Silakan login terlebih dahulu.');
        router.replace('/admin/login');
        return;
      }

      // Jika ada token tapi belum ada user, coba fetch user
      if (token && !user) {
        try {
          await useAuthStore.getState().fetchUser();
        } catch (err: any) {
          // Jika error 401 (token expired), baru tendang
          if (err?.response?.status === 401) {
            toast.error('Sesi berakhir. Silakan login ulang.');
            router.replace('/admin/login');
            return;
          }
          // Jika 403 (Forbidden), jangan tendang! Biarkan halaman jalan, tapi munculkan pesan.
          if (err?.response?.status === 403) {
             toast.error('Akses Ditolak: Anda tidak punya izin ke halaman ini.');
          }
        }
      }

      // Cek Role
      const currentUser = useAuthStore.getState().user;
      if (currentUser && !allowedRoles.includes(currentUser.role)) {
        toast.error('Akses Ditolak: Role Anda tidak sesuai.');
        if (currentUser.role === 'operator') {
          router.replace('/operator/pengaduan');
        } else {
          router.replace('/admin/dashboard');
        }
        return;
      }

      setIsChecking(false);
    };

    checkAuth();
  }, [router, allowedRoles]);

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  return <>{children}</>;
}