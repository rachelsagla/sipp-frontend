// src/app/operator/layout.tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MessageSquare, LogOut, KeyRound } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, mustChangePassword, logout, fetchUser } = useAuthStore();

  useEffect(() => { fetchUser(); }, [fetchUser]);

  useEffect(() => {
    if (!isLoading && !user) router.push('/admin/login');
  }, [isLoading, user, router]);

  useEffect(() => {
    // Arahkan ke halaman wajib-ganti jika belum ganti password
    if (!isLoading && user && mustChangePassword && pathname !== '/operator/wajib-ganti-password') {
      router.replace('/operator/wajib-ganti-password');
    }
  }, [isLoading, user, mustChangePassword, pathname, router]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Berhasil keluar');
      router.push('/admin/login');
    } catch {
      router.push('/admin/login');
    }
  };

  // KONDISI 1: Wajib ganti password
  if (mustChangePassword) {
    // Jika di halaman wajib-ganti, tampilkan full tanpa sidebar
    if (pathname === '/operator/wajib-ganti-password') {
      return <>{children}</>;
    }
    // Jika user iseng buka menu lain, tampilkan layar loading (tunggu redirect)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // KONDISI 2: Loading
  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div 
          className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mb-4"
          style={{ borderColor: '#052659', borderTopColor: 'transparent' }}
        ></div>
        <p className="text-gray-500 font-medium animate-pulse">Memvalidasi sesi login...</p>
      </div>
    );
  }

  // KONDISI 3: Tampilan Dashboard Normal (Sidebar muncul)
  const displayName = user.name || 'Operator';
  const displayBidang = user.bidang?.nama_bidang || user.role || 'Operator';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-20">
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <Link href="/operator/pengaduan" className="flex items-center gap-3">
            <img src="/logo-placeholder.svg" alt="Logo" className="w-8 h-8" />
            <div>
              <h1 className="font-bold text-gray-900 leading-tight">SIPP Operator</h1>
              <p className="text-[10px] text-gray-500">BKPSDM Buleleng</p>
            </div>
          </Link>
        </div>

        <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          <Link
            href="/operator/pengaduan"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith('/operator/pengaduan')
                ? 'bg-primary-700 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <MessageSquare size={18} />
            Pengaduan
          </Link>
          <Link
            href="/operator/change-password"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith('/operator/change-password')
                ? 'bg-primary-700 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <KeyRound size={18} />
            Ubah Password
          </Link>
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">{displayName}</p>
              <p className="text-xs text-gray-500 truncate">{displayBidang}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 text-sm text-danger-600 font-medium px-4 py-2 hover:bg-danger-50 w-full rounded-lg transition-colors border border-danger-100"
          >
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="font-semibold text-gray-800">SIPP Operator</span>
            <span>/</span>
            <span>{pathname.includes('change-password') ? 'Ubah Password' : 'Pengaduan'}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-800">{displayName}</p>
              <p className="text-xs text-gray-500">NIP: {user.nip || '-'}</p>
            </div>
            <span className="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1.5 rounded-md border border-primary-100">
              {displayBidang}
            </span>
          </div>
        </header>
        <main className="p-6 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}