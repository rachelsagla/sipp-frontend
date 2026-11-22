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

function StaticCard({ card }: { card: any }) {
  const Icon = card.icon;

  return (
    <div
      // h-full biar tingginya rata semua
      className="relative group h-full bg-white rounded-2xl border border-gray-100 p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-blue-100 cursor-default flex flex-col"
    >
      <div className="relative z-10 flex flex-col h-full">
        
        {/* Ikon */}
        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-blue-100">
          <Icon size={22} className="text-blue-600" />
        </div>
        
        {/* Konten: mt-auto bikin teks nempel ke bawah biar sejajar */}
        <div className="mt-auto">
          <p className="text-sm text-gray-500 font-medium mb-1 tracking-wide">{card.label}</p>
          
          {/* Cek apakah ini kartu Jam Layanan (teksnya panjang). 
              Kalau iya, font-nya dibikin lebih kecil (text-xl) biar proporsional. */}
          <p className={`font-extrabold text-gray-900 tracking-tight ${
            card.label === 'Jam Layanan' ? 'text-xl md:text-2xl leading-tight' : 'text-3xl'
          }`}>
            {card.value}
          </p>
          
          {card.sublabel && (
            <p className="text-xs text-gray-400 mt-1.5">{card.sublabel}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InfografisGrid({ data = mockBeranda as any }: InfografisGridProps) {
  const cards = [];

  if (data?.kartu_pengaduan !== false) {
    cards.push({ icon: MessageSquare, label: 'Pengaduan Masuk', value: data.pengaduan?.total || 0, sublabel: `${data.pengaduan?.baru || 0} baru` });
  }
  if (data?.kartu_survei !== false) {
    cards.push({ icon: ClipboardList, label: 'Responden Survei', value: data.survei?.responden || 0, sublabel: data.survei?.periode || 'Belum Ada Periode' });
  }
  if (data?.kartu_pegawai !== false) {
    cards.push({ icon: Users, label: 'Pegawai BKPSDM', value: data.pegawai?.jumlah || 0, sublabel: 'data terbaru' });
  }
  if (data?.kartu_kontak !== false) {
    cards.push({ icon: Phone, label: 'Jam Layanan', value: data.kontak?.jam_layanan || '-', sublabel: data.kontak?.hari || '' });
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