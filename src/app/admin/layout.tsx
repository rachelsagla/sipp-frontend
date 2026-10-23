'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import {
  Home,
  FileText,
  Globe,
  MessageSquare,
  BarChart3,
  ClipboardList,
  Users,
  Settings,
  LogOut,
  Bell,
} from 'lucide-react';

const menuItems = [
  { label: 'Beranda', href: '/admin/dashboard', icon: Home, roles: ['superadmin', 'admin', 'operator'] },
  { label: 'Informasi Pelayanan', href: '/admin/informasi-pelayanan', icon: FileText, roles: ['superadmin', 'admin'] },
  { label: 'Aplikasi Pelayanan', href: '/admin/portal-aplikasi', icon: Globe, roles: ['superadmin', 'admin'] },
  { label: 'Survei', href: '/admin/survei', icon: BarChart3, roles: ['superadmin', 'admin'] },
  { label: 'Pengaduan', href: '/admin/pengaduan', icon: MessageSquare, roles: ['superadmin', 'admin', 'operator'] },
  { label: 'Log Aktivitas', href: '/admin/log-aktivitas', icon: ClipboardList, roles: ['superadmin', 'admin'] },
  { label: 'Manajemen Akun', href: '/admin/pengguna', icon: Users, roles: ['superadmin'] },
  { label: 'Pengaturan', href: '/admin/pengaturan', icon: Settings, roles: ['superadmin', 'admin', 'operator'] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // State untuk mencegah Hydration Error di Next.js
  const [mounted, setMounted] = useState(false);

  // Ambil state terbaru dari Zustand
  const { user, isLoading, logout, fetchUser } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Panggil fetchUser setiap kali layout dimuat/refresh
  useEffect(() => {
    if (mounted) {
      fetchUser();
    }
  }, [mounted, fetchUser]);

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  // 1. Cegah render sebelum komponen siap (Next.js Hydration)
  if (!mounted) return null;

  // 2. Jika sedang mengecek token ke backend, tampilkan layar loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 animate-pulse">Memvalidasi sesi login...</p>
      </div>
    );
  }

  // 3. Jika di halaman login, langsung tampilkan halamannya
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // 4. Jika proses loading selesai tapi tidak ada user, tendang ke login
  if (!user) {
    if (typeof window !== 'undefined') router.push('/admin/login');
    return null; 
  }

  // Filter menu berdasarkan role user
  const visibleMenu = menuItems.filter((item) => item.roles.includes(user.role));
  const currentMenu = menuItems.find((item) => pathname.startsWith(item.href));
  const pageTitle = currentMenu ? `Kelola ${currentMenu.label}` : 'Dashboard';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* SIDEBAR KIRI */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed inset-y-0 left-0 z-10">
        <div className="p-5 border-b border-gray-100 flex items-center gap-3">
          <img src="/logo-placeholder.svg" alt="Logo" className="w-8 h-8" />
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">SIPP BKPSDM</p>
            <p className="text-[10px] text-gray-500">Admin</p>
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
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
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

        {/* Profil Bawah Sidebar */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 transition"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {/* KONTEN KANAN */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* HEADER ATAS */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-gray-800">
            {pageTitle}
          </h1>
          
          <div className="flex items-center gap-6">
            {/* Notifikasi */}
            <button className="relative text-gray-400 hover:text-gray-600">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                1
              </span>
            </button>

            {/* Profil Kanan Atas */}
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-tight">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                {user.name.charAt(0)}
              </div>
              <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-md capitalize">
                {user.role}
              </span>
            </div>
          </div>
        </header>

        {/* ISI HALAMAN */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}