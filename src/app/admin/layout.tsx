// src/app/admin/layout.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useSidebarStore } from '@/store/sidebarStore';
import {
  Home, FileText, Globe, MessageSquare, BarChart3,
  ClipboardList, Users, Settings, LogOut, Loader2, Menu
} from 'lucide-react';

const menuItems = [
  { label: 'Beranda', href: '/admin/dashboard', icon: Home, roles: ['superadmin', 'admin', 'operator'] },
  { label: 'Informasi Pelayanan', href: '/admin/informasi-pelayanan', icon: FileText, roles: ['superadmin', 'admin'] },
  { label: 'Aplikasi Pelayanan', href: '/admin/portal-aplikasi', icon: Globe, roles: ['superadmin', 'admin'] },
  { label: 'Survei', href: '/admin/survei', icon: BarChart3, roles: ['superadmin', 'admin'] },
  { label: 'Pengaduan', href: '/admin/pengaduan', icon: MessageSquare, roles: ['superadmin', 'admin', 'operator'] },
  { label: 'Log Aktivitas', href: '/admin/log-aktivitas', icon: ClipboardList, roles: ['superadmin', 'admin'] },
  { label: 'Manajemen Akun', href: '/admin/user', icon: Users, roles: ['superadmin'] },
  { label: 'Pengaturan', href: '/admin/pengaturan', icon: Settings, roles: ['superadmin', 'admin', 'operator'] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isCollapsed, toggleSidebar } = useSidebarStore();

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

  useEffect(() => {
    if (mounted && !isLoading && user && mustChangePassword && pathname !== '/admin/change-password') {
      router.replace('/admin/change-password');
    }
  }, [mounted, isLoading, user, mustChangePassword, pathname, router]);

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
        <div className="w-10 h-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium animate-pulse text-sm">Memvalidasi sesi login...</p>
      </div>
    );
  }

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
      <aside className={`bg-white border-r border-gray-200 flex flex-col fixed inset-y-0 left-0 z-10 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        
        {/* HEADER */}
        <div className={`p-5 border-b border-gray-100 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <img src="/logo-placeholder.svg" alt="Logo" className="w-8 h-8 shrink-0" />
            {!isCollapsed && (
              <div className="whitespace-nowrap">
                {/* 👇 UKURAN FONT SUDAH DIPERBAIKI 👇 */}
                <p className="font-bold text-gray-900 text-sm leading-tight">SIPP BKPSDM</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            )}
          </div>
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
        <nav className="flex-1 overflow-y-auto py-4 overflow-x-hidden">
          <ul className="space-y-1 px-3">
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    className={`flex items-center rounded-lg text-sm font-medium transition ${isCollapsed ? 'justify-center p-3' : 'px-3 py-2.5 gap-3'} ${isActive ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
                  >
                    <Icon size={18} className="shrink-0" />
                    {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* PROFIL & LOGOUT */}
        <div className="p-4 border-t border-gray-100">
          <Link
            href="/admin/profile"
            className={`flex items-center gap-3 mb-4 hover:opacity-80 transition-opacity cursor-pointer ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? "Buka Profil Saya" : undefined}
          >
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs shrink-0">
              {user.name?.charAt(0) || '?'}
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                {/* 👇 UKURAN FONT SUDAH DIPERBAIKI 👇 */}
                <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">NIP: {nipDisplay}</p>
              </div>
            )}
          </Link>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={isCollapsed ? 'Keluar' : undefined}
            className={`flex items-center gap-2 text-sm font-medium text-danger-600 hover:text-danger-700 transition disabled:opacity-50 ${isCollapsed ? 'justify-center w-full p-2' : ''}`}
          >
            {isLoggingOut ? <Loader2 size={16} className="animate-spin shrink-0" /> : <LogOut size={16} className="shrink-0" />}
            {!isCollapsed && <span>{isLoggingOut ? 'Memproses...' : 'Keluar'}</span>}
          </button>
        </div>
      </aside>

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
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
              <span className="bg-primary-100 text-primary-700 text-xs font-bold px-2 py-1 rounded-md capitalize">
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