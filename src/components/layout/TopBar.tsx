// src/components/layout/TopBar.tsx
'use client';

import { useState, useEffect } from 'react';
import { Phone, Mail } from 'lucide-react';
import { getBerandaPublic } from '@/lib/api/beranda';

export default function TopBar() {
  // 1. Inisialisasi state KOSONG (tanpa hardcode)
  const [kontak, setKontak] = useState({ 
    telepon: '', 
    email: '' 
  });

  useEffect(() => {
    // 2. Selalu ambil data dari API, di halaman manapun TopBar ini dipasang
    getBerandaPublic()
      .then((res) => {
        const rootData = res?.data?.data || res?.data || res;
        const pengaturanKontak = rootData?.pengaturan?.kontak;

        // 3. Set data persis sesuai yang ada di Admin. Tanpa || 'default'
        if (pengaturanKontak) {
          setKontak({
            telepon: pengaturanKontak.telepon || '', 
            email: pengaturanKontak.email || ''
          });
        }
      })
      .catch((err) => console.error('Gagal ambil data TopBar:', err));
  }, []);

  return (
    <div className="bg-primary-800 text-white text-xs">
      <div className="container mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-semibold tracking-wider uppercase text-center sm:text-left">
          Portal BKPSDM Kabupaten Buleleng
        </p>
        <div className="flex items-center gap-4">
          {/* Hanya tampilkan jika datanya benar-benar ada dari API */}
          {kontak.telepon && (
            <a
              href={`tel:${kontak.telepon}`}
              className="flex items-center gap-1.5 hover:opacity-80 transition"
            >
              <Phone size={14} />
              <span>{kontak.telepon}</span>
            </a>
          )}
          {kontak.email && (
            <a
              href={`mailto:${kontak.email}`}
              className="flex items-center gap-1.5 hover:opacity-80 transition"
            >
              <Mail size={14} />
              <span>{kontak.email}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}