'use client';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getBerandaPublic } from '@/lib/api/beranda';

export default function Footer() {
  const [kontak, setKontak] = useState([
    { icon: MapPin, text: 'Baktiseraga, Buleleng, Bali' },
    { icon: Phone, text: '(0362) 1234567' },
    { icon: Mail, text: 'bkpsdm@example.com' },
    { icon: Clock, text: 'Senin–Jumat 08.00–15.30 WITA' },
  ]);

  // State untuk Logo Sistem (bukan foto profil user)
  const [logoSrc, setLogoSrc] = useState<string | null>(null);

  const tautanCepat = [
    { label: 'Informasi Pelayanan', href: '/informasi-pelayanan' },
    { label: 'Portal Aplikasi', href: '/portal-aplikasi' },
    { label: 'Survei Kepuasan', href: '/survei' },
    { label: 'Pengaduan', href: '/pengaduan' },
  ];

  useEffect(() => {
    getBerandaPublic()
      .then((res) => {
        const rootData = res?.data?.data || res?.data || res;
        
        // 1. SET LOGO DARI PENGATURAN ADMIN
        // Sesuaikan 'logo' dengan nama field di API backend-mu (misal: 'logo_url')
        const logoAPI = rootData?.pengaturan?.logo || rootData?.pengaturan?.logo_url;
        if (logoAPI) {
          setLogoSrc(logoAPI);
        }

        // 2. SET KONTAK
        const kontakAPI = rootData?.pengaturan?.kontak;
        if (kontakAPI) {
          setKontak([
            { icon: MapPin, text: kontakAPI.alamat || 'Baktiseraga, Buleleng, Bali' },
            { icon: Phone, text: kontakAPI.telepon || '(0362) 1234567' },
            { icon: Mail, text: kontakAPI.email || 'bkpsdm@example.com' },
            // AMBIL LANGSUNG DARI API. Jangan ditambah teks manual agar sesuai inputan Admin.
            // Cek di API-mu, apakah field-nya 'jam_operasional' atau 'jam'
            { icon: Clock, text: kontakAPI.jam_operasional || kontakAPI.jam || 'Senin–Jumat 08.00–15.30 WITA' },
          ]);
        }
      })
      .catch((err) => console.error('Gagal ambil data footer:', err));
  }, []);

  return (
    <footer className="bg-blue-900 text-white pt-12 pb-6">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            
            {/* LOGO DINAMIS (Sama seperti Header) */}
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-bold text-xl overflow-hidden shrink-0 text-blue-900">
              {logoSrc ? (
                <img 
                  src={logoSrc} 
                  alt="Logo BKPSDM" 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                'S'
              )}
            </div>

            <div>
              <h3 className="font-bold text-lg">SIPP BKPSDM</h3>
              <p className="text-sm text-blue-200">Kabupaten Buleleng</p>
            </div>
          </div>
          <p className="text-sm text-blue-200 leading-relaxed">Sistem Informasi Pelayanan Publik BKPSDM Kabupaten Buleleng.</p>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-4">Kontak</h4>
          <ul className="space-y-3">
            {kontak.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={index} className="flex items-start gap-3 text-sm text-blue-200">
                  <Icon size={18} className="shrink-0 mt-0.5" />
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-lg mb-4">Tautan Cepat</h4>
          <ul className="space-y-2">
            {tautanCepat.map((item, index) => (
              <li key={index}>
                <Link href={item.href} className="text-sm text-blue-200 hover:text-white transition-colors">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-10 pt-6 border-t border-blue-800 text-center text-sm text-blue-300">
        © 2026 BKPSDM Kabupaten Buleleng. Hak cipta dilindungi.
      </div>
    </footer>
  );
}