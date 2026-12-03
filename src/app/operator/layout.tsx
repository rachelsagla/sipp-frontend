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
   
    if (pathname.includes('/admin/login')) return;

    if (!isLoading && !user) router.push('/admin/login');
  }, [isLoading, user, router, pathname]);

  useEffect(() => {
   
    if (pathname.includes('/admin/login')) return;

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

 
  if (pathname.includes('/admin/login')) {
    return <>{children}</>;
  }

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mb-4" style={{ borderColor: '#052659', borderTopColor: 'transparent' }}></div>
        <p className="text-gray-500 font-medium animate-pulse">Memvalidasi sesi login...</p>
      </div>
    );
  }

  if (mustChangePassword && pathname === '/operator/wajib-ganti-password') {
    return <>{children}</>;
  }

  if (mustChangePassword && pathname !== '/operator/wajib-ganti-password') {
    return null;
  }

  const displayName = user.name || 'Operator';
  const displayBidang = user.bidang?.nama_bidang || user.role || 'Operator';
  const activeIndex = pathname.startsWith('/operator/pengaduan') ? 0 : pathname.startsWith('/operator/change-password') ? 1 : -1;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-primary-700 flex flex-col fixed h-full z-20">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link href="/operator/pengaduan" className="flex items-center gap-3">
            <img src="/logo-bkpsdm.png" alt="Logo" className="w-9 h-9 shrink-0 rounded-full bg-white p-1 object-contain" />
            <div>
              <h1 className="font-bold text-white leading-tight">SIPP Operator</h1>
              <p className="text-[10px] text-white/70">BKPSDM Buleleng</p>
            </div>
          </Link>
        </div>
        <div className="relative flex-1 flex flex-col gap-2 py-6 pl-3 overflow-y-auto overflow-x-hidden">
          <div
            className={`pointer-events-none absolute left-3 right-0 top-6 h-11 rounded-l-full bg-gray-50 transition-[transform,opacity] duration-300 ease-in-out ${activeIndex < 0 ? 'opacity-0' : 'opacity-100'}`}
            style={{ transform: `translateY(${Math.max(activeIndex, 0) * 3.25}rem)` }}
          >
            <span className="absolute right-0 -top-5 h-5 w-5 rounded-br-full bg-transparent shadow-[5px_5px_0_5px] shadow-gray-50" />
            <span className="absolute right-0 -bottom-5 h-5 w-5 rounded-tr-full bg-transparent shadow-[5px_-5px_0_5px] shadow-gray-50" />
          </div>
          <Link href="/operator/pengaduan" className={`relative z-10 flex h-11 items-center gap-3 mr-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-300 ${pathname.startsWith('/operator/pengaduan') ? 'text-primary-700' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
            <MessageSquare size={18} /> Pengaduan
          </Link>
          <Link href="/operator/change-password" className={`relative z-10 flex h-11 items-center gap-3 mr-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-300 ${pathname.startsWith('/operator/change-password') ? 'text-primary-700' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
            <KeyRound size={18} /> Ubah Password
          </Link>
        </div>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{displayName}</p>
              <p className="text-xs text-white/70 truncate">{displayBidang}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center justify-center gap-2 text-sm text-white/80 hover:text-white font-medium px-4 py-2 hover:bg-white/10 w-full rounded-lg transition-colors border border-white/20">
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