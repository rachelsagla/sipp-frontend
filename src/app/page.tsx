// src/app/page.tsx
  'use client';

  import { useEffect, useState, useMemo } from 'react';
  import Header from '@/components/layout/Header';
  import RunningText from '@/components/layout/RunningText';
  import HeroSection from '@/components/beranda/HeroSection';
  import InfografisGrid from '@/components/beranda/InfografisGrid';
  import CtaSection from '@/components/beranda/CtaSection';
  import IndeksKepuasan from '@/components/beranda/IndeksKepuasan';
  import StatistikPengaduan from '@/components/beranda/StatistikPengaduan';
  import LayananUtama from '@/components/beranda/LayananUtama';
  import PortalAplikasiSection from '@/components/beranda/PortalAplikasiSection';
  // import LacakPilKB from '@/components/beranda/LacakPilKB';
  import PapanMonitor from '@/components/beranda/PapanMonitor';
  import Footer from '@/components/layout/Footer';
  import { getBerandaPublic } from '@/lib/api/beranda';
  import api from '@/lib/axios';
  import Skeleton from '@/components/ui/Skeleton';
  import Loader from '@/components/ui/Loader';

  export default function BerandaPage() {
    const [dataBeranda, setDataBeranda] = useState<any>(null);
    const [dataSurvei, setDataSurvei] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loaderDone, setLoaderDone] = useState(false);

    useEffect(() => {
    const timer = setTimeout(() => setLoaderDone(true), 1500);
    return () => clearTimeout(timer);
  }, []);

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
          if (isMounted) setIsLoading(false);
        }
      };
      fetchBeranda();
      return () => { isMounted = false; };
    }, []);

    useEffect(() => {
      let isMounted = true;
      const fetchSurvei = async () => {
        try {
          const res = await api.get('/public/survei/hasil-publik');
          if (isMounted) setDataSurvei(res?.data?.data || null);
        } catch (error) {
          console.error('Gagal load data survei:', error);
        }
      };
      fetchSurvei();
      return () => { isMounted = false; };
    }, []);

    const data: any = useMemo(() => {
      if (!dataBeranda) return null;
      const totalPengaduan = dataBeranda?.statistik?.pengaduan?.total || 0;
      const baru = dataBeranda?.statistik?.pengaduan?.per_status?.baru?.count || 0;
      const selesai = dataBeranda?.statistik?.pengaduan?.per_status?.selesai?.count || 0;
      const diprosesAPI = (dataBeranda?.statistik?.pengaduan?.per_status?.diproses?.count || 0) + (dataBeranda?.statistik?.pengaduan?.per_status?.menunggu_konfirmasi?.count || 0) + (dataBeranda?.statistik?.pengaduan?.per_status?.diteruskan?.count || 0) + (dataBeranda?.statistik?.pengaduan?.per_status?.baru_diteruskan?.count || 0);
      const sisa = totalPengaduan - baru - selesai;
      const diprosesFinal = Math.max(diprosesAPI, sisa > 0 ? sisa : 0);

      return {
        pengaduan: { total: totalPengaduan, baru, diproses: diprosesFinal, selesai },
        survei: { responden: dataSurvei?.total_responden || 0, periode: dataSurvei?.periode?.nama || 'Belum Ada Periode' },
        pegawai: { jumlah: dataBeranda?.pengaturan?.beranda?.jumlah_pegawai || 0 },
        kontak: { telepon: dataBeranda?.pengaturan?.kontak?.telepon || '', email: dataBeranda?.pengaturan?.kontak?.email || '', alamat: dataBeranda?.pengaturan?.kontak?.alamat || '', jam_layanan: dataBeranda?.pengaturan?.kontak?.jam || '' },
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

    if (!loaderDone) {
    return <Loader loaded={false} />;
  }

    if (isLoading) {
      return (
        <>
          <Header />
          <main className="min-h-screen bg-gray-50 pb-12 pt-16">
            <div className="container mx-auto px-4 mt-8 space-y-8">
              <Skeleton className="h-[60vh] w-full rounded-[2rem]" />
            </div>
          </main>
        </>
      );
    }

    if (!data) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-danger-500 font-medium">Gagal memuat data. Pastikan Backend menyala.</p>
        </div>
      );
    }

    return (
      <>
        <Header />
        
        <main className="bg-white">
          <HeroSection runningText={data.running_text} runningTextAktif={data.running_text_aktif} />

          <div className="relative bg-white">
            
            {/* Running Text */}
            {/* <div className="relative z-40 -mt-7 w-full">
              <RunningText text={data.running_text} aktif={data.running_text_aktif} />
            </div> */}

            {/* Konten Bawah */}
            <div className="container mx-auto px-4 mt-8 pb-20">
              <div className="animate-fade-up">
                <InfografisGrid data={data} />
              </div>
              
              <div className="animate-fade-up delay-300 mt-8">
                <CtaSection />
              </div>
              
              <section className="container mx-auto pb-8 animate-fade-up delay-300 mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  <IndeksKepuasan data={data} />
                  <StatistikPengaduan data={data} />
                </div>
              </section>

              <div className="mt-12">
                <LayananUtama />
              </div>

              <PortalAplikasiSection />
              {/* <LacakPilKB /> */}
              <PapanMonitor />
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }