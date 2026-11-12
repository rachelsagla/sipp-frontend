'use client';

import { useEffect, useState, useMemo } from 'react';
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
  const [dataBeranda, setDataBeranda] = useState<any>(null);
  const [dataSurvei, setDataSurvei] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. API BERANDA (Kunci utama penentu loading)
  useEffect(() => {
    let isMounted = true;
    const fetchBeranda = async () => {
      try {
        const res = await getBerandaPublic();
        const rootData = res?.data?.data || res?.data || res;
        if (isMounted) setDataBeranda(rootData);
      } catch (error) {
        console.error('Gagal load data beranda:', error);
      } finally {
        // Mematikan loading HANYA SETELAH API beranda selesai/gagal
        if (isMounted) setIsLoading(false);
      }
    };
    fetchBeranda();
    return () => { isMounted = false; };
  }, []);

  // 2. API SURVEI (Berjalan di belakang layar)
  useEffect(() => {
    let isMounted = true;
    const fetchSurvei = async () => {
      try {
        const res = await api.get('/public/survei/hasil-publik');
        if (isMounted) setDataSurvei(res?.data?.data || null);
      } catch (error) {
        console.error('Gagal load data survei:', error);
      }
      // setIsLoading TIDAK DIPAKAI DI SINI AGAR TIDAK BENTROK
    };
    fetchSurvei();
    return () => { isMounted = false; };
  }, []);

  // 3. MAPPING DATA
  const data: any = useMemo(() => {
    if (!dataBeranda) return null;

    const totalPengaduan = dataBeranda?.statistik?.pengaduan?.total || 0;
    const baru = dataBeranda?.statistik?.pengaduan?.per_status?.baru?.count || 0;
    const selesai = dataBeranda?.statistik?.pengaduan?.per_status?.selesai?.count || 0;
    
    const diprosesAPI = 
      (dataBeranda?.statistik?.pengaduan?.per_status?.diproses?.count || 0) + 
      (dataBeranda?.statistik?.pengaduan?.per_status?.menunggu_konfirmasi?.count || 0) + 
      (dataBeranda?.statistik?.pengaduan?.per_status?.diteruskan?.count || 0);

    const sisa = totalPengaduan - baru - selesai;
    const diprosesFinal = Math.max(diprosesAPI, sisa > 0 ? sisa : 0);

    return {
      pengaduan: { total: totalPengaduan, baru, diproses: diprosesFinal, selesai },
      survei: { 
        responden: dataSurvei?.total_responden || 0, 
        periode: dataSurvei?.periode?.nama || 'Belum Ada Periode' 
      },
      pegawai: { jumlah: dataBeranda?.pengaturan?.beranda?.jumlah_pegawai || 0 },
      kontak: {
        telepon: dataBeranda?.pengaturan?.kontak?.telepon || '',
        email: dataBeranda?.pengaturan?.kontak?.email || '',
        alamat: dataBeranda?.pengaturan?.kontak?.alamat || '',
        jam_layanan: dataBeranda?.pengaturan?.kontak?.jam || '',
      },
      running_text: dataBeranda?.running_text?.teks || 'Selamat datang di SIPP BKPSDM',
      running_text_aktif: dataBeranda?.running_text?.aktif ?? true, 
      logo_url: dataBeranda?.pengaturan?.logo_url || '',
      kartu_pengaduan: dataBeranda?.pengaturan?.beranda?.kartu_pengaduan ?? true,
      kartu_survei: dataBeranda?.pengaturan?.beranda?.kartu_survei ?? true,
      kartu_pegawai: dataBeranda?.pengaturan?.beranda?.kartu_pegawai ?? true,
      kartu_kontak: dataBeranda?.pengaturan?.beranda?.kartu_kontak ?? true,
      ikm: { nilai: dataSurvei?.ikm?.avg_skala_100 || 0, mutu: dataSurvei?.ikm?.mutu?.huruf || '-' },
      ipkp: { nilai: dataSurvei?.ipkp?.avg_skala_100 || 0, mutu: dataSurvei?.ipkp?.mutu?.huruf || '-' },
      ipak: { nilai: dataSurvei?.ipak?.avg_skala_100 || 0, mutu: dataSurvei?.ipak?.mutu?.huruf || '-' },
    };
  }, [dataBeranda, dataSurvei]);

  // TAMPILAN SKELETON (Akan tampil sampai API beranda selesai)
  if (isLoading) {
    return (
      <>
        <TopBar />
        <Header />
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

  // JIKA API BERANDA GAGAL TOTAL
  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-red-500 font-medium">Gagal memuat data. Pastikan Backend menyala.</p>
      </div>
    );
  }

  // TAMPILAN UTAMA
  return (
    <>
      <TopBar />
      <Header />
      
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