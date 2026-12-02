// src/components/layout/Header.tsx
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Search } from 'lucide-react';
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
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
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

  // Tutup drawer setiap pindah halaman
  useEffect(() => {
    setMobileOpen(false);
    setSearchTerm('');
  }, [pathname]);

  // Kunci scroll halaman + tutup dengan tombol Escape saat drawer terbuka
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [mobileOpen]);

  // Menu yang cocok dengan kata yang diketik (untuk saran & langsung buka halaman)
  const keyword = searchTerm.trim();
  const menuMatches = keyword
    ? menuItems.filter((item) => item.label.toLowerCase().includes(keyword.toLowerCase()))
    : [];

  const cariDiLayanan = () => {
    setMobileOpen(false);
    setSearchTerm('');
    router.push(keyword ? `/informasi-pelayanan?search=${encodeURIComponent(keyword)}` : '/informasi-pelayanan');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Kalau cocok dengan nama menu, langsung buka halaman itu
    if (menuMatches.length > 0) {
      setMobileOpen(false);
      setSearchTerm('');
      router.push(menuMatches[0].href);
      return;
    }
    cariDiLayanan();
  };

  // LOGIKA WARNA DINAMIS
  const isTransparent = pathname === '/' && !isScrolled;

  return (
    <>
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
          aria-label="Buka menu"
          className={`md:hidden p-2 rounded-lg transition-all duration-300 ${
            isTransparent ? 'text-white hover:bg-white/20' : 'text-gray-600 hover:text-primary-700 hover:bg-primary-50'
          }`}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>

    {/* MOBILE DRAWER (di luar <header> karena backdrop-blur membuat elemen fixed ikut terkurung) */}
    {/* Overlay gelap */}
    <div
      onClick={() => setMobileOpen(false)}
      aria-hidden="true"
      className={`md:hidden fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-all duration-300 ${mobileOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
    />

    {/* Panel sidebar */}
    <aside
      aria-hidden={!mobileOpen}
      className={`md:hidden fixed top-0 left-0 z-[70] h-full w-[85%] max-w-sm bg-white shadow-xl flex flex-col transition-all duration-300 ease-in-out ${mobileOpen ? 'translate-x-0 visible' : '-translate-x-full invisible'}`}
    >
      <div className="h-16 shrink-0 px-4 flex items-center justify-between border-b border-gray-100">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <div className="relative w-9 h-9 shrink-0 rounded-full overflow-hidden">
            {logo ? (
              <Image src={logo} alt="Logo" fill className="object-cover" unoptimized />
            ) : (
              <div className="w-full h-full bg-primary-700 text-white flex items-center justify-center font-bold">S</div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-extrabold text-base leading-tight text-gray-900 truncate">SIPP BKPSDM</p>
            <p className="text-[11px] font-medium text-gray-500 truncate">Kabupaten Buleleng</p>
          </div>
        </Link>
        <button
          aria-label="Tutup menu"
          onClick={() => setMobileOpen(false)}
          className="p-2 rounded-lg text-gray-600 hover:text-primary-700 hover:bg-primary-50 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* SEARCH BAR */}
        <form onSubmit={handleSearch} role="search" className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari layanan..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 text-base focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300"
          />
        </form>

        {/* SARAN SAAT MENGETIK */}
        {keyword && (
          <div className="space-y-1">
            {menuMatches.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-primary-700 transition-colors"
              >
                <Search size={16} className="text-gray-400 shrink-0" />
                <span className="truncate">Buka {item.label}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={cariDiLayanan}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors text-left"
            >
              <Search size={16} className="shrink-0" />
              <span className="truncate">Cari &quot;{keyword}&quot; di Informasi Pelayanan</span>
            </button>
          </div>
        )}

        <nav className={`space-y-1 ${keyword ? 'hidden' : ''}`}>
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
        </nav>
      </div>
    </aside>
    </>
  );
}

export default function Header({ logo }: { logo?: string }) {
  return (
    <Suspense fallback={<div className="h-16 bg-white shadow-sm fixed top-0 w-full z-50"></div>}>
      <HeaderContent logo={logo} />
    </Suspense>
  );
}
