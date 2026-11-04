import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export default function PengaduanLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <Header />
      <main className="min-h-[80vh] bg-gray-50 pb-12">
        {children}
      </main>
      <Footer />
    </>
  );
}