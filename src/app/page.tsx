'use client';

import { useEffect, useState } from 'react';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import RunningText from '@/components/layout/RunningText';
import HeroSection from '@/components/beranda/HeroSection';
import InfografisGrid from '@/components/beranda/InfografisGrid';
import CtaSection from '@/components/beranda/CtaSection';
import IndeksKepuasan from '@/components/beranda/IndeksKepuasan';
import StatistikPengaduan from '@/components/beranda/StatistikPengaduan';
import LayananUtama from '@/components/beranda/LayananUtama';
import PortalAplikasiSection from '@/components/beranda/PortalAplikasiSection';
import LacakPilKB from '@/components/beranda/LacakPilKB';
import PapanMonitor from '@/components/beranda/PapanMonitor';
import Footer from '@/components/layout/Footer';
import { getBerandaPublic } from '@/lib/api/beranda';

export default function BerandaPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBerandaPublic()
      .then((res) => {
        const mappedData = {
          pengaduan: { total: res.statistik?.total_pengaduan || 0, baru: res.statistik?.pengaduan_baru || 0, diproses: 0, selesai: 0 },
          survei: { responden: res.statistik?.total_responden || 0, periode: 'Triwulan 3 2026' },
          pegawai: { jumlah: res.beranda?.jumlah_pegawai || 0 },
          kontak: {
            telepon: res.pengaturan?.kontak?.telepon || '(0362) 1234567',
            email: res.pengaturan?.kontak?.email || 'bkpsdm@example.com',
            alamat: res.pengaturan?.kontak?.alamat || 'Baktiseraga, Buleleng',
            jam_layanan: res.pengaturan?.kontak?.jam || '08.00-15.30',
            hari: 'Senin-Jumat',
          },
          running_text: res.running_text?.teks || 'Selamat datang di SIPP BKPSDM',
          ikm: { nilai: 97.25, mutu: 'A' },
          ipkp: { nilai: 97.00, mutu: 'A' },
          ipak: { nilai: 96.75, mutu: 'A' },
        };
        setData(mappedData);
      })
      .catch((err) => console.error("Gagal load data:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><p className="text-gray-500 animate-pulse">Memuat Beranda...</p></div>;
  }

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><p className="text-red-500">Gagal memuat data. Pastikan Backend menyala.</p></div>;
  }

  return (
    <>
      <TopBar telepon={data.kontak.telepon} email={data.kontak.email} />
      <Header />
      <RunningText text={data.running_text} />
      
      <main>
        <HeroSection />
        <InfografisGrid data={data} />
        <CtaSection />
        
        <section className="container mx-auto px-4 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <IndeksKepuasan data={data} />
            <StatistikPengaduan data={data} />
          </div>
        </section>

        <LayananUtama />
        <PortalAplikasiSection />
        <LacakPilKB />
        <PapanMonitor />
      </main>

      <Footer />
    </>
  );
}