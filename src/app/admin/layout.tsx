'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import {
  Home, FileText, Globe, MessageSquare, BarChart3,
  ClipboardList, Users, Settings, LogOut, Loader2
} from 'lucide-react';

const menuItems = [
  { label: 'Beranda', href: '/admin/dashboard', icon: Home, roles: ['superadmin', 'admin', 'operator'] },
  { label: 'Informasi Pelayanan', href: '/admin/informasi-pelayanan', icon: FileText, roles: ['superadmin', 'admin'] },
  { label: 'Aplikasi Pelayanan', href: '/admin/portal-aplikasi', icon: Globe, roles: ['superadmin', 'admin'] },
  { label: 'Survei', href: '/admin/survei', icon: BarChart3, roles: ['superadmin', 'admin'] },
  { label: 'Pengaduan', href: '/admin/pengaduan', icon: MessageSquare, roles: ['superadmin', 'admin', 'operator'] },
  { label: 'Log Aktivitas', href: '/admin/log-aktivitas', icon: ClipboardList, roles: ['superadmin', 'admin'] },
  { label: 'Manajemen Akun', href: '/admin/user', icon: Users, roles: ['superadmin'] }, // ← HANYA SUPERADMIN
  { label: 'Pengaturan', href: '/admin/pengaturan', icon: Settings, roles: ['superadmin', 'admin', 'operator'] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const { user, isLoading, mustChangePassword, logout, fetchUser } = useAuthStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (mounted) fetchUser(); }, [mounted, fetchUser]);

  useEffect(() => {
    if (mounted && !isLoading && !user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [mounted, isLoading, user, pathname, router]);

  // Guard: must_change_password → tendang ke /admin/change-password
  useEffect(() => {
    if (mounted && !isLoading && user && mustChangePassword && pathname !== '/admin/change-password') {
      router.replace('/admin/change-password');
    }
  }, [mounted, isLoading, user, mustChangePassword, pathname, router]);

  // 👇 TAMBAHAN BARU: Guard Operator → tendang ke /operator/pengaduan
  useEffect(() => {
    if (mounted && !isLoading && user && user.role === 'operator' && !mustChangePassword) {
      router.replace('/operator/pengaduan');
    }
  }, [mounted, isLoading, user, mustChangePassword, router]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.push('/admin/login');
    } catch (error) {
      console.error('Gagal logout:', error);
      router.push('/admin/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (pathname === '/admin/login') return <>{children}</>;

  if (!mounted || isLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-[#005b9f] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium animate-pulse">Memvalidasi sesi login...</p>
      </div>
    );
  }

  // Wajib ganti password → tanpa sidebar, form terpusat
  if (mustChangePassword) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        {children}
      </div>
    );
  }

  const visibleMenu = menuItems.filter((item) => item.roles.includes(user.role));
  const currentMenu = menuItems.find((item) => pathname.startsWith(item.href));
  const nipDisplay = user.nip || '-';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed inset-y-0 left-0 z-10">
        <div className="p-5 border-b border-gray-100 flex items-center gap-3">
          <img src="/logo-placeholder.svg" alt="Logo" className="w-8 h-8" />
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">SIPP BKPSDM</p>
            <p className="text-[10px] text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <Link
            href="/admin/profile"
            className="flex items-center gap-3 mb-4 hover:opacity-80 transition-opacity cursor-pointer"
            title="Buka Profil Saya"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
              {user.name?.charAt(0) || '?'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
              <p className="text-[10px] text-gray-500 truncate">NIP: {nipDisplay}</p>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 transition disabled:opacity-50"
          >
            {isLoggingOut ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />}
            {isLoggingOut ? 'Memproses...' : 'Keluar'}
          </button>
        </div>
      </aside>

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold text-gray-800">
              {user.role === 'superadmin' ? 'SIPP Superadmin' : 'SIPP Admin'}
            </span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-500 font-medium">{currentMenu?.label || 'Dashboard'}</span>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/admin/profile"
              className="flex items-center gap-3 border-l border-gray-200 pl-6 hover:opacity-80 transition-opacity cursor-pointer"
              title="Buka Profil Saya"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-tight">{user.name}</p>
                <p className="text-xs text-gray-500">NIP: {nipDisplay}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                {user.name?.charAt(0) || '?'}
              </div>
              <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-md capitalize">
                {user.role}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}