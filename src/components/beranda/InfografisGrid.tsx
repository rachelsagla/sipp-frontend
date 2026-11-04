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

export default function InfografisGrid({ data = mockBeranda as any }: InfografisGridProps) {
  const cards = [];

  // Cek satu per satu. Jika nilainya true (atau belum diatur), masukkan ke array.
  if (data?.kartu_pengaduan !== false) {
    cards.push({
      icon: MessageSquare,
      label: 'Pengaduan Masuk',
      value: data.pengaduan?.total || 0,
      sublabel: `${data.pengaduan?.baru || 0} baru`,
    });
  }

  if (data?.kartu_survei !== false) {
    cards.push({
      icon: ClipboardList,
      label: 'Responden Survei',
      value: data.survei?.responden || 0,
      sublabel: data.survei?.periode || 'Belum Ada Periode',
    });
  }

  if (data?.kartu_pegawai !== false) {
    cards.push({
      icon: Users,
      label: 'Pegawai BKPSDM',
      value: data.pegawai?.jumlah || 0,
      sublabel: 'data terbaru',
    });
  }

  if (data?.kartu_kontak !== false) {
    cards.push({
      icon: Phone,
      label: 'Jam Layanan',
      value: data.kontak?.jam_layanan || '-',
      sublabel: data.kontak?.hari || '', 
    });
  }

  // LOGIKA DINAMIS: Menentukan jumlah kolom berdasarkan sisa kartu
  let gridCols = 'grid-cols-1'; 
  if (cards.length === 2) gridCols = 'grid-cols-1 sm:grid-cols-2';
  if (cards.length === 3) gridCols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  if (cards.length === 4) gridCols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="container mx-auto px-4 -mt-12 relative z-20">
      <div className={`grid ${gridCols} gap-4`}>
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center mb-4">
                <Icon size={24} className="text-white" />
              </div>
              <p className="text-sm text-gray-500 mb-1">{card.label}</p>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {card.value}
              </p>
              {card.sublabel && (
                <p className="text-xs text-gray-400">{card.sublabel}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}