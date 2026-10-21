import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import RunningText from '@/components/layout/RunningText';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/beranda/HeroSection';
import InfografisGrid from '@/components/beranda/InfografisGrid';
import CtaSection from '@/components/beranda/CtaSection';
import IndeksKepuasan from '@/components/beranda/IndeksKepuasan';
import StatistikPengaduan from '@/components/beranda/StatistikPengaduan';
import LayananUtama from '@/components/beranda/LayananUtama';
import PortalAplikasiSection from '@/components/beranda/PortalAplikasiSection';
import LacakPilKB from '@/components/beranda/LacakPilKB';
import PapanMonitor from '@/components/beranda/PapanMonitor';



export default function BerandaPage() {
  return (
    <>
      <TopBar />
      <Header />
      <RunningText />
      
      <main>
        <HeroSection />
        <InfografisGrid />
        <CtaSection />
         <section className="container mx-auto px-4 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <IndeksKepuasan />
            <StatistikPengaduan />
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