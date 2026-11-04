'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

// [PERUBAHAN 1]: Tambahkan interface untuk menerima props logo
interface HeaderProps {
  logo?: string;
}

const menuItems = [
  { label: 'Beranda', href: '/' },
  { label: 'Informasi Pelayanan', href: '/informasi-pelayanan' },
  { label: 'Portal Aplikasi', href: '/portal-aplikasi' },
  { label: 'Survei Kepuasan', href: '/survei' },
  { label: 'Pengaduan', href: '/pengaduan' },
];

// [PERUBAHAN 2]: Tambahkan parameter { logo } di dalam kurung
export default function Header({ logo }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo + Nama */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          {/* [PERUBAHAN 3]: Ubah src agar mengambil dari props, dengan fallback placeholder */}
          <img
            src={logo || "/logo-placeholder.svg"}
            alt="Logo BKPSDM"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="leading-tight">
            <p className="font-bold text-blue-700 text-base sm:text-lg">
              SIPP BKPSDM
            </p>
            <p className="text-xs text-gray-500">Kabupaten Buleleng</p>
          </div>
        </Link>

        {/* Menu Desktop */}
        <nav className="hidden lg:flex items-center gap-6">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition ${
                  isActive
                    ? 'text-blue-600'
                    : 'text-gray-700 hover:text-blue-600'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Menu Mobile Toggle */}
        <button
          className="lg:hidden text-gray-700"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Menu Mobile Dropdown */}
      {mobileOpen && (
        <nav className="lg:hidden border-t border-gray-100 bg-white">
          <div className="container mx-auto px-4 py-2 flex flex-col">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-3 text-sm font-medium border-b border-gray-100 last:border-0 ${
                    isActive ? 'text-blue-600' : 'text-gray-700'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}