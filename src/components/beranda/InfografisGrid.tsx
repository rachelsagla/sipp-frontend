import { MessageSquare, ClipboardList, Users, Phone } from 'lucide-react';
import { BerandaData } from '@/types';
import mockBeranda from '@/lib/mock/beranda.json';

interface InfografisGridProps {
  data?: BerandaData;
}

export default function InfografisGrid({ data = mockBeranda }: InfografisGridProps) {
  const cards = [
    {
      icon: MessageSquare,
      label: 'Pengaduan Masuk',
      value: data.pengaduan.total,
      sublabel: `${data.pengaduan.baru} baru`,
    },
    {
      icon: ClipboardList,
      label: 'Responden Survei',
      value: data.survei.responden,
      sublabel: data.survei.periode,
    },
    {
      icon: Users,
      label: 'Pegawai BKPSDM',
      value: data.pegawai.jumlah,
      sublabel: 'data terbaru',
    },
    {
      icon: Phone,
      label: 'Jam Layanan',
      value: data.kontak.jam_layanan,
      sublabel: data.kontak.hari,
    },
  ];

  return (
    <section className="container mx-auto px-4 -mt-12 relative z-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center mb-4">
                <Icon size={24} className="text-white" />
              </div>
              <p className="text-sm text-gray-500 mb-1">{card.label}</p>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {card.value}
              </p>
              <p className="text-xs text-gray-400">{card.sublabel}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}