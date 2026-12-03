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
      router.replace(user.role === 'operator' ? '/operator/wajib-ganti-password' : '/admin/change-password');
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
  const activeIndex = visibleMenu.findIndex((item) => pathname.startsWith(item.href));

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className={`bg-primary-700 flex flex-col fixed inset-y-0 left-0 z-10 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        
        {/* HEADER */}
        <div className={`p-5 border-b border-white/10 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <img src="/logo-bkpsdm.png" alt="Logo" className="w-9 h-9 shrink-0 rounded-full bg-white p-1 object-contain" />
            {!isCollapsed && (
              <div className="whitespace-nowrap">
                {/*UKURAN FONT*/}
                <p className="font-bold text-white text-sm leading-tight">SIPP BKPSDM</p>
                <p className="text-xs text-white/70 capitalize">{user.role}</p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <button onClick={toggleSidebar} className="text-white/70 hover:text-white transition">
              <Menu size={20} />
            </button>
          )}
        </div>

        {isCollapsed && (
          <div className="flex justify-center mt-4">
            <button onClick={toggleSidebar} className="text-white/70 hover:text-white transition p-2 bg-white/10 hover:bg-white/20 rounded-lg">
              <Menu size={20} />
            </button>
          </div>
        )}

        {/* MENU LIST */}
        <nav className="flex-1 overflow-y-auto py-4 overflow-x-hidden">
          <ul className="relative flex flex-col gap-2 pl-3">
            <div
              className={`pointer-events-none absolute left-3 right-0 top-0 h-11 rounded-l-full bg-gray-50 transition-[transform,opacity] duration-300 ease-in-out ${activeIndex < 0 ? 'opacity-0' : 'opacity-100'}`}
              style={{ transform: `translateY(${Math.max(activeIndex, 0) * 3.25}rem)` }}
            >
              <span className="absolute right-0 -top-5 h-5 w-5 rounded-br-full bg-transparent shadow-[5px_5px_0_5px] shadow-gray-50" />
              <span className="absolute right-0 -bottom-5 h-5 w-5 rounded-tr-full bg-transparent shadow-[5px_-5px_0_5px] shadow-gray-50" />
            </div>
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href} className="relative z-10">
                  <Link
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    className={`flex h-11 items-center mr-3 rounded-lg text-sm font-medium transition-colors duration-300 ${isCollapsed ? 'justify-center p-3' : 'px-3 py-2.5 gap-3'} ${isActive ? 'text-primary-700' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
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
        <div className="p-4 border-t border-white/10">
          <Link
            href="/admin/profile"
            className={`flex items-center gap-3 mb-4 hover:opacity-80 transition-opacity cursor-pointer ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? "Buka Profil Saya" : undefined}
          >
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
              {user.name?.charAt(0) || '?'}
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                {/* 👇 UKURAN FONT SUDAH DIPERBAIKI 👇 */}
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-white/70 truncate">NIP: {nipDisplay}</p>
              </div>
            )}
          </Link>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={isCollapsed ? 'Keluar' : undefined}
            className={`flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition disabled:opacity-50 ${isCollapsed ? 'justify-center w-full p-2' : ''}`}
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
              <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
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