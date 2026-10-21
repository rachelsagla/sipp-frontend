import Link from 'next/link';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  const kontak = [
    { icon: MapPin, text: 'Baktiseraga, Buleleng, Bali' },
    { icon: Phone, text: '(0362) 1234567' },
    { icon: Mail, text: 'bkpsdm@example.com' },
    { icon: Clock, text: 'Senin–Jumat 08.00–15.30 WITA' },
  ];

  const tautanCepat = [
    { label: 'Informasi Pelayanan', href: '/informasi-pelayanan' },
    { label: 'Portal Aplikasi', href: '/portal-aplikasi' },
    { label: 'Survei Kepuasan', href: '/survei' },
    { label: 'Pengaduan', href: '/pengaduan' },
    { label: 'Cek Status Pengaduan', href: '/pengaduan/cek' },
  ];

  return (
    <footer className="bg-blue-800 text-white mt-12">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Kolom 1: Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-bold text-blue-800 text-lg">
                S
              </div>
              <div>
                <p className="font-bold text-base">SIPP BKPSDM</p>
                <p className="text-xs text-blue-200">Kabupaten Buleleng</p>
              </div>
            </div>
            <p className="text-sm text-blue-100 leading-relaxed">
              Sistem Informasi Pelayanan Publik BKPSDM Kabupaten Buleleng.
              Satu pintu informasi dan layanan kepegawaian.
            </p>
          </div>

          {/* Kolom 2: Kontak */}
          <div>
            <h3 className="font-bold text-base mb-4">Kontak</h3>
            <ul className="space-y-3">
              {kontak.map((item, index) => {
                const Icon = item.icon;
                return (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-blue-100"
                  >
                    <Icon size={16} className="shrink-0 mt-0.5" />
                    <span>{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Kolom 3: Tautan Cepat */}
          <div>
            <h3 className="font-bold text-base mb-4">Tautan Cepat</h3>
            <ul className="space-y-2">
              {tautanCepat.map((item, index) => (
                <li key={index}>
                  <Link
                    href={item.href}
                    className="text-sm text-blue-100 hover:text-white transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-blue-700">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-xs text-blue-200">
            © 2026 BKPSDM Kabupaten Buleleng. Hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}