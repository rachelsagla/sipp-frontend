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
import api from '@/lib/axios';
import Skeleton from '@/components/ui/Skeleton';

export default function BerandaPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getBerandaPublic(),
      api.get('/public/survei/hasil-publik').catch(() => ({ data: null }))
    ])
      .then(([resBeranda, resSurvei]) => {
        // Antisipasi struktur response Axios vs Fetch biasa
        const rootData = resBeranda?.data?.data || resBeranda?.data || resBeranda; 
        const surveiData = resSurvei?.data?.data;

        // 👇 PERHITUNGAN PENGADUAN YANG DIPERBAIKI 👇
        const totalPengaduan = rootData?.statistik?.pengaduan?.total || 0;
        const baru = rootData?.statistik?.pengaduan?.per_status?.baru?.count || 0;
        const selesai = rootData?.statistik?.pengaduan?.per_status?.selesai?.count || 0;
        
        // Ambil nilai asli dari API (jika suatu saat backend mengirimnya)
        const diprosesAPI = 
          (rootData?.statistik?.pengaduan?.per_status?.diproses?.count || 0) + 
          (rootData?.statistik?.pengaduan?.per_status?.menunggu_konfirmasi?.count || 0) + 
          (rootData?.statistik?.pengaduan?.per_status?.diteruskan?.count || 0);
          
        // Hitung sisa (jika backend tidak mengirim data menunggu/diteruskan)
        const sisa = totalPengaduan - baru - selesai;
        
        // Gunakan angka yang paling besar antara data API atau data sisa
        const diprosesFinal = Math.max(diprosesAPI, sisa > 0 ? sisa : 0);
        // 👆 --------------------------------------------------- 👆

        const mappedData = {
          pengaduan: { 
            total: totalPengaduan, 
            baru: baru, 
            diproses: diprosesFinal, // <-- Ini hasil akhirnya (7)
            selesai: selesai 
          },
          survei: { 
            responden: surveiData?.total_responden || 0, 
            periode: surveiData?.periode?.nama || 'Belum Ada Periode' 
          },
          pegawai: { jumlah: rootData?.pengaturan?.beranda?.jumlah_pegawai || 0 },
          kontak: {
            telepon: rootData?.pengaturan?.kontak?.telepon || '(0362) 1234567',
            email: rootData?.pengaturan?.kontak?.email || 'bkpsdm@example.com',
            alamat: rootData?.pengaturan?.kontak?.alamat || 'Baktiseraga, Buleleng',
            jam_layanan: rootData?.pengaturan?.kontak?.jam || '08.00-15.30',
            //hari: 'Senin-Jumat',
          },
          running_text: rootData?.running_text?.teks || 'Selamat datang di SIPP BKPSDM',
          running_text_aktif: rootData?.running_text?.aktif ?? true, 
          
          logo_url: rootData?.pengaturan?.logo_url || '',
          kartu_pengaduan: resBeranda?.pengaturan?.beranda?.kartu_pengaduan ?? true,
          kartu_survei: resBeranda?.pengaturan?.beranda?.kartu_survei ?? true,
          kartu_pegawai: resBeranda?.pengaturan?.beranda?.kartu_pegawai ?? true,
          kartu_kontak: resBeranda?.pengaturan?.beranda?.kartu_kontak ?? true,
          
          ikm: { 
            nilai: surveiData?.ikm?.avg_skala_100 || 0, 
            mutu: surveiData?.ikm?.mutu?.huruf || '-' 
          },
          ipkp: { 
            nilai: surveiData?.ipkp?.avg_skala_100 || 0, 
            mutu: surveiData?.ipkp?.mutu?.huruf || '-' 
          },
          ipak: { 
            nilai: surveiData?.ipak?.avg_skala_100 || 0, 
            mutu: surveiData?.ipak?.mutu?.huruf || '-' 
          },
        };
        setData(mappedData);
      })
      .catch((err) => console.error("Gagal load data:", err))
      .finally(() => setLoading(false));
  }, []);

  // TAMPILAN SKELETON
  if (loading) {
    return (
      <>
        <TopBar />
        <Header logo="" />
        <RunningText text="Memuat beranda..." aktif={true} />
        
        <main className="min-h-screen bg-gray-50 pb-12">
          <div className="h-[280px] bg-gradient-to-b from-slate-200/70 to-slate-100/30 w-full" />
          
          <div className="container mx-auto px-4 -mt-12 relative z-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-50 flex flex-col gap-4">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-6 w-2/3" />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-50 h-72 flex flex-col">
                <Skeleton className="h-6 w-1/3 mb-6" />
                <Skeleton className="w-full flex-1" />
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-50 h-72 flex flex-col">
                <Skeleton className="h-6 w-1/3 mb-6" />
                <div className="flex flex-1 items-center justify-center">
                  <Skeleton className="w-40 h-40 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-red-500 font-medium">Gagal memuat data. Pastikan Backend menyala.</p>
      </div>
    );
  }

  return (
    <>
      <TopBar telepon={data.kontak.telepon} email={data.kontak.email} />
      <Header logo={data.logo_url} />
      
      <RunningText text={data.running_text} aktif={data.running_text_aktif} />
      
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