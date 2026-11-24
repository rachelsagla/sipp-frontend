// src/components/layout/Footer.tsx
'use client';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getBerandaPublic } from '@/lib/api/beranda';

export default function Footer() {
  const [kontak, setKontak] = useState([
    { icon: MapPin, text: 'Baktiseraga, Buleleng, Bali' },
    { icon: Phone, text: '(0362) 1234567' },
    { icon: Mail, text: 'bkpsdm@example.com' },
    { icon: Clock, text: 'Senin–Jumat 08.00–15.30 WITA' },
  ]);

  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [tahun, setTahun] = useState<number | string>('');

  const tautanCepat = [
    { label: 'Informasi Pelayanan', href: '/informasi-pelayanan' },
    { label: 'Portal Aplikasi', href: '/portal-aplikasi' },
    { label: 'Survei Kepuasan', href: '/survei' },
    { label: 'Pengaduan', href: '/pengaduan' },
  ];

  useEffect(() => {
    setTahun(new Date().getFullYear());

    getBerandaPublic()
      .then((res) => {
        const rootData = res?.data?.data || res?.data || res;
        
        const logoAPI = rootData?.pengaturan?.logo || rootData?.pengaturan?.logo_url;
        if (logoAPI) {
          setLogoSrc(logoAPI);
        }

        const kontakAPI = rootData?.pengaturan?.kontak;
        if (kontakAPI) {
          setKontak([
            { icon: MapPin, text: kontakAPI.alamat || 'Baktiseraga, Buleleng, Bali' },
            { icon: Phone, text: kontakAPI.telepon || '(0362) 1234567' },
            { icon: Mail, text: kontakAPI.email || 'bkpsdm@example.com' },
            { icon: Clock, text: kontakAPI.jam_operasional || kontakAPI.jam || 'Senin–Jumat 08.00–15.30 WITA' },
          ]);
        }
      })
      .catch((err) => console.error('Gagal ambil data footer:', err));
  }, []);

  return (
    // MENGGUNAKAN BIRU SOLID YANG SAMA DENGAN TEMA (TANPA GRADASI ANEH)
    <footer className="bg-primary-800 text-white relative overflow-hidden">
      
      {/* SENTUHAN MODERN: Efek Glow/Ambient tipis di pojok biar nggak flat banget */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-primary-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 pt-16 pb-8 relative z-10 grid grid-cols-1 md:grid-cols-12 gap-12">
        
        {/* KOLOM 1: BRANDING */}
        <div className="md:col-span-5 space-y-6">
          <div className="flex items-center gap-4 group">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center font-bold text-xl overflow-hidden shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-300 p-1">
              {logoSrc ? (
                <img 
                  src={logoSrc} 
                  alt="Logo BKPSDM" 
                  className="w-full h-full object-contain" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-primary-800">S</span>
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-xl tracking-tight">SIPP BKPSDM</h3>
              <p className="text-sm text-primary-200 font-medium tracking-wide mt-1">Kabupaten Buleleng</p>
            </div>
          </div>
          <p className="text-sm text-primary-100/80 leading-relaxed max-w-md pr-4">
            Sistem Informasi Pelayanan Publik BKPSDM Kabupaten Buleleng. Kami berkomitmen memberikan pelayanan terbaik untuk ASN dan masyarakat.
          </p>
        </div>

        {/* KOLOM 2: KONTAK */}
        <div className="md:col-span-4">
          <h4 className="font-bold text-lg mb-6 text-white tracking-wide">Hubungi Kami</h4>
          <ul className="space-y-4">
            {kontak.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={index} className="flex items-start gap-4 text-sm text-primary-100 group">
                  {/* Ikon dengan background biru lebih gelap biar kontras */}
                  <div className="p-2.5 bg-primary-950/50 rounded-xl group-hover:bg-white group-hover:text-primary-800 transition-all duration-300 shadow-sm">
                    <Icon size={18} className="shrink-0 transition-colors" />
                  </div>
                  <span className="mt-2 leading-relaxed group-hover:text-white transition-colors">{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* KOLOM 3: TAUTAN CEPAT */}
        <div className="md:col-span-3">
          <h4 className="font-bold text-lg mb-6 text-white tracking-wide">Tautan Cepat</h4>
          <ul className="space-y-3">
            {tautanCepat.map((item, index) => (
              <li key={index}>
                <Link 
                  href={item.href} 
                  className="text-sm text-primary-100/90 hover:text-white transition-all duration-300 flex items-center gap-2 group w-fit"
                >
                  {/* Garis kecil yang memanjang saat di-hover */}
                  <span className="w-0 h-[2px] bg-primary-300 group-hover:w-4 transition-all duration-300 rounded-full" />
                  {item.label}
                  <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-primary-300" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* COPYRIGHT AREA */}
      <div className="container mx-auto px-4 mt-12 pt-6 border-t border-primary-700 relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-primary-200/70 font-medium">
          © {tahun || '2026'} BKPSDM Kabupaten Buleleng. Hak cipta dilindungi.
        </p>
        <div className="flex gap-6 text-sm text-primary-200/70 font-medium">
          <Link href="/kebijakan-privasi" className="hover:text-white transition-colors">Kebijakan Privasi</Link>
          <Link href="/syarat-ketentuan" className="hover:text-white transition-colors">Syarat & Ketentuan</Link>
        </div>
      </div>
    </footer>
  );
}