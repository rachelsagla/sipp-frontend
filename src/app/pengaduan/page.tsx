// src/app/pengaduan/page.tsx
import PengaduanLanding from '@/components/pengaduan/PengaduanLanding';

export default function PengaduanPage() {
  return (
    <div className="min-h-screen bg-gray-50/50 py-8 md:py-12">
      {/* Container standard: full width, max-w-5xl, padding responsif */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <PengaduanLanding />
      </div>
    </div>
  );
}