// src/components/beranda/InfografisGrid.tsx
'use client';

import { MessageSquare, ClipboardList, Users, Phone } from 'lucide-react';
import { BerandaData } from '@/types';
import mockBeranda from '@/lib/mock/beranda.json';

interface InfografisGridProps {
  data?: BerandaData & {
    kartu_pengaduan?: boolean;
    kartu_survei?: boolean;
    kartu_pegawai?: boolean;
    kartu_kontak?: boolean;
  };
}

// Warna tiap kartu (hanya untuk tampilan)
const TONES: Record<string, { bar: string; icon: string; pill: string; watermark: string }> = {
  primary: { bar: 'bg-primary-600', icon: 'bg-primary-50 text-primary-700', pill: 'bg-primary-50 text-primary-700', watermark: 'text-primary-700' },
  success: { bar: 'bg-success-500', icon: 'bg-success-100 text-success-700', pill: 'bg-success-100 text-success-700', watermark: 'text-success-700' },
  warning: { bar: 'bg-warning-500', icon: 'bg-warning-100 text-warning-700', pill: 'bg-warning-100 text-warning-700', watermark: 'text-warning-700' },
  neutral: { bar: 'bg-gray-700', icon: 'bg-gray-100 text-gray-700', pill: 'bg-gray-100 text-gray-700', watermark: 'text-gray-700' },
};

function StaticCard({ card }: { card: any }) {
  const Icon = card.icon;
  const tone = TONES[card.tone] || TONES.primary;

  return (
    <div
      className="relative group h-full bg-white rounded-2xl border border-gray-200 p-6 overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg hover:border-gray-300 cursor-default flex flex-col"
    >
      {/* Garis warna di sisi kiri */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${tone.bar}`}></div>

      {/* Ikon besar samar di pojok sebagai latar */}
      {/* <Icon
        size={96}
        strokeWidth={1.5}
        className={`absolute -right-4 -bottom-4 opacity-[0.07] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6 ${tone.watermark}`}
      /> */}

      <div className="relative z-10 flex flex-col h-full">

        {/* Ikon + label */}
        <div className="flex items-center gap-3 mb-5">
          <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${tone.icon}`}>
            <Icon size={20} />
          </div>
          <p className="text-sm text-gray-500 font-medium tracking-wide">{card.label}</p>
        </div>

        {/* Konten */}
        <div className="mt-auto">
          <p className={`font-extrabold text-gray-900 tracking-tight ${
            card.label === 'Jam Layanan' ? 'text-lg md:text-xl leading-tight' : 'text-3xl md:text-4xl'
          }`}>
            {card.value}
          </p>

          {card.sublabel && (
            <p className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-3 ${tone.pill}`}>{card.sublabel}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InfografisGrid({ data = mockBeranda as any }: InfografisGridProps) {
  const cards = [];

  if (data?.kartu_pengaduan !== false) {
    cards.push({ icon: MessageSquare, tone: 'primary', label: 'Pengaduan Masuk', value: data.pengaduan?.total || 0, sublabel: `${data.pengaduan?.baru || 0} baru` });
  }
  if (data?.kartu_survei !== false) {
    cards.push({ icon: ClipboardList, tone: 'primary', label: 'Responden Survei', value: data.survei?.responden || 0, sublabel: data.survei?.periode || 'Belum Ada Periode' });
  }
  if (data?.kartu_pegawai !== false) {
    cards.push({ icon: Users, tone: 'primary', label: 'Pegawai BKPSDM', value: data.pegawai?.jumlah || 0, sublabel: 'data terbaru' });
  }
  if (data?.kartu_kontak !== false) {
    cards.push({ icon: Phone, tone: 'primary', label: 'Jam Layanan', value: data.kontak?.jam_layanan || '-', sublabel: data.kontak?.hari || '' });
  }

  let gridCols = 'grid-cols-1';
  if (cards.length === 2) gridCols = 'grid-cols-1 sm:grid-cols-2';
  if (cards.length === 3) gridCols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  if (cards.length === 4) gridCols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="container mx-auto px-4 relative z-20">
      <div className={`grid ${gridCols} gap-5 items-stretch`}>
        {cards.map((card, index) => (
          <StaticCard key={index} card={card} />
        ))}
      </div>
    </section>
  );
}
