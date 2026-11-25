// src/app/operator/layout.tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MessageSquare, LogOut, KeyRound, Menu } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSidebarStore } from '@/store/sidebarStore';
import toast from 'react-hot-toast';

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, mustChangePassword, logout, fetchUser } = useAuthStore();
  const { isCollapsed, toggleSidebar } = useSidebarStore();

  useEffect(() => { fetchUser(); }, [fetchUser]);

  useEffect(() => {
    if (!isLoading && !user) router.push('/admin/login');
  }, [isLoading, user, router]);

  useEffect(() => {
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

  if (mustChangePassword) {
    if (pathname === '/operator/wajib-ganti-password') return <>{children}</>;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mb-4" style={{ borderColor: '#052659', borderTopColor: 'transparent' }}></div>
        <p className="text-gray-500 font-medium animate-pulse">Mengalihkan...</p>
      </div>
    );
  }

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mb-4" style={{ borderColor: '#052659', borderTopColor: 'transparent' }}></div>
        <p className="text-gray-500 font-medium animate-pulse">Memvalidasi sesi login...</p>
      </div>
    );
  }

  const displayName = user.name || 'Operator';
  const displayBidang = user.bidang?.nama_bidang || user.role || 'Operator';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className={`bg-white border-r border-gray-200 flex flex-col fixed h-full z-20 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        
        {/* HEADER LOGO & TOGGLE */}
        <div className={`h-16 flex items-center border-b border-gray-100 ${isCollapsed ? 'justify-center px-0' : 'justify-between px-6'}`}>
          <Link href="/operator/pengaduan" className="flex items-center gap-3 overflow-hidden">
            <img src="/logo-placeholder.svg" alt="Logo" className="w-8 h-8 shrink-0" />
            {!isCollapsed && (
              <div className="whitespace-nowrap">
                {/* 👇 UKURAN FONT SUDAH DIPERBAIKI 👇 */}
                <h1 className="font-bold text-gray-900 text-sm leading-tight">SIPP Operator</h1>
                <p className="text-xs text-gray-500">BKPSDM Buleleng</p>
              </div>
            )}
          </Link>
          {!isCollapsed && (
            <button onClick={toggleSidebar} className="text-gray-400 hover:text-primary-700 transition">
              <Menu size={20} />
            </button>
          )}
        </div>

        {isCollapsed && (
          <div className="flex justify-center mt-4">
            <button onClick={toggleSidebar} className="text-gray-400 hover:text-primary-700 transition p-2 bg-gray-50 hover:bg-gray-100 rounded-lg">
              <Menu size={20} />
            </button>
          </div>
        )}

        {/* MENU LIST */}
        <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto overflow-x-hidden">
          <Link
            href="/operator/pengaduan"
            title={isCollapsed ? 'Pengaduan' : undefined}
            className={`flex items-center rounded-lg text-sm font-medium transition-all duration-200 ${isCollapsed ? 'justify-center p-3' : 'px-4 py-3 gap-3'} ${pathname.startsWith('/operator/pengaduan') ? 'bg-primary-700 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <MessageSquare size={18} className="shrink-0" />
            {!isCollapsed && <span>Pengaduan</span>}
          </Link>
          <Link
            href="/operator/change-password"
            title={isCollapsed ? 'Ubah Password' : undefined}
            className={`flex items-center rounded-lg text-sm font-medium transition-all duration-200 ${isCollapsed ? 'justify-center p-3' : 'px-4 py-3 gap-3'} ${pathname.startsWith('/operator/change-password') ? 'bg-primary-700 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <KeyRound size={18} className="shrink-0" />
            {!isCollapsed && <span>Ubah Password</span>}
          </Link>
        </div>

        {/* PROFIL & LOGOUT */}
        <div className={`p-4 border-t border-gray-100 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
          <div className={`flex items-center gap-3 mb-4 ${isCollapsed ? 'justify-center' : 'px-2'}`}>
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold shrink-0" title={isCollapsed ? displayName : undefined}>
              {displayName.charAt(0).toUpperCase()}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                {/* 👇 UKURAN FONT SUDAH DIPERBAIKI 👇 */}
                <p className="text-sm font-bold text-gray-800 truncate">{displayName}</p>
                <p className="text-xs text-gray-500 truncate">{displayBidang}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            title={isCollapsed ? 'Keluar' : undefined}
            className={`flex items-center justify-center gap-2 text-sm text-danger-600 font-medium py-2 hover:bg-danger-50 rounded-lg transition-colors border border-danger-100 ${isCollapsed ? 'w-10 h-10 p-0' : 'w-full px-4'}`}
          >
            <LogOut size={16} className="shrink-0" />
            {!isCollapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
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