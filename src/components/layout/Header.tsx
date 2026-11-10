'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState, useEffect, Suspense } from 'react';
import { getBerandaPublic } from '@/lib/api/beranda';

const menuItems = [
  { label: 'Beranda', href: '/' },
  { label: 'Informasi Pelayanan', href: '/informasi-pelayanan' },
  { label: 'Portal Aplikasi', href: '/portal-aplikasi' },
  { label: 'Survei Kepuasan', href: '/survei' },
  { label: 'Pengaduan', href: '/pengaduan' },
];

// Pisahkan isi Header ke komponen lain agar bisa dibungkus Suspense
function HeaderContent({ logo: propLogo }: { logo?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logo, setLogo] = useState<string | null>(propLogo || null);

  useEffect(() => {
    if (!propLogo) {
      getBerandaPublic()
        .then((res) => {
          const rootData = res?.data?.data || res?.data || res;
          const logoUrl = rootData?.pengaturan?.logo_url;
          if (logoUrl) setLogo(logoUrl);
        })
        .catch((err) => console.error('Gagal ambil logo:', err));
    }
  }, [propLogo]);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gray-200">
            {logo ? (
              <Image src={logo} alt="Logo" fill className="object-cover" unoptimized />
            ) : (
              <div className="w-full h-full bg-blue-600 text-white flex items-center justify-center font-bold">S</div>
            )}
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-gray-900">SIPP BKPSDM</h1>
            <p className="text-xs text-gray-500">Kabupaten Buleleng</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href} className={`text-sm font-medium transition-colors ${pathname === item.href ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'}`}>
              {item.label}
            </Link>
          ))}
        </nav>

        <button className="md:hidden p-2 text-gray-600" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 p-4 space-y-3">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`block text-sm font-medium ${pathname === item.href ? 'text-blue-600' : 'text-gray-600'}`}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

// Bungkus dengan Suspense di sini
export default function Header({ logo }: { logo?: string }) {
  return (
    <Suspense fallback={<div className="h-16 bg-white shadow-sm"></div>}>
      <HeaderContent logo={logo} />
    </Suspense>
  );
}