// src/components/layout/Header.tsx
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

function HeaderContent({ logo: propLogo }: { logo?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logo, setLogo] = useState<string | null>(propLogo || null);
  
  // STATE UNTUK DETEKSI SCROLL
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    // Cek apakah halaman ini punya Hero Section (Beranda)
    // Kalau bukan beranda, paksa navbar solid putih
    const isHome = pathname === '/';

    const handleScroll = () => {
      if (isHome) {
        setIsScrolled(window.scrollY > 20); // Ubah warna setelah scroll 20px
      } else {
        setIsScrolled(true); // Halaman lain selain beranda selalu solid
      }
    };

    // Cek posisi awal saat load
    handleScroll();

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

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

  // LOGIKA WARNA DINAMIS
  const isTransparent = pathname === '/' && !isScrolled;

  return (
    <header 
      className={`fixed top-0 w-full z-50 transition-all duration-500 ease-in-out ${
        isTransparent 
          ? 'bg-transparent py-2' // Transparan di atas hero
          : 'bg-white/90 backdrop-blur-md shadow-sm py-0' // Solid putih saat scroll
      }`}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className={`relative w-10 h-10 rounded-full overflow-hidden border-2 transition-all duration-500 ${isTransparent ? 'border-white/50 group-hover:border-white' : 'border-transparent group-hover:border-primary-100'}`}>
            {logo ? (
              <Image src={logo} alt="Logo" fill className="object-cover" unoptimized />
            ) : (
              <div className="w-full h-full bg-primary-700 text-white flex items-center justify-center font-bold text-lg">S</div>
            )}
          </div>
          <div className="transition-transform duration-300">
            <h1 className={`font-extrabold text-lg leading-tight tracking-tight transition-colors duration-300 ${isTransparent ? 'text-white drop-shadow-md' : 'text-gray-900'}`}>
              SIPP BKPSDM
            </h1>
            <p className={`text-[11px] font-medium tracking-wide transition-colors duration-300 ${isTransparent ? 'text-white/80' : 'text-gray-500'}`}>
              Kabupaten Buleleng
            </p>
          </div>
        </Link>

        {/* DESKTOP MENU */}
        <nav className="hidden md:flex items-center gap-6">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                className="relative py-2 text-sm font-semibold transition-colors duration-300 group"
              >
                <span className={`transition-colors duration-300 ${
                  isActive 
                    ? (isTransparent ? 'text-white' : 'text-primary-700') 
                    : (isTransparent ? 'text-white/80 hover:text-white' : 'text-gray-600 hover:text-gray-900')
                }`}>
                  {item.label}
                </span>
                {/* Garis bawah animasi */}
                <span className={`absolute bottom-0 left-0 w-full h-0.5 transform origin-center transition-transform duration-300 ease-out ${
                  isTransparent ? 'bg-white' : 'bg-primary-700'
                } ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
              </Link>
            );
          })}
        </nav>

        {/* MOBILE MENU BUTTON */}
        <button 
          className={`md:hidden p-2 rounded-lg transition-all duration-300 ${
            isTransparent ? 'text-white hover:bg-white/20' : 'text-gray-600 hover:text-primary-700 hover:bg-primary-50'
          }`} 
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-white/95 backdrop-blur-md border-t border-gray-100 px-4 py-4 space-y-2 shadow-lg">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                onClick={() => setMobileOpen(false)} 
                className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-700'}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}

export default function Header({ logo }: { logo?: string }) {
  return (
    <Suspense fallback={<div className="h-16 bg-white shadow-sm fixed top-0 w-full z-50"></div>}>
      <HeaderContent logo={logo} />
    </Suspense>
  );
}