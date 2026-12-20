// src/components/beranda/IndeksKepuasan.tsx
'use client';

import { Star } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { BerandaData } from '@/types';
import mockBeranda from '@/lib/mock/beranda.json';
import { useInView, usePrefersReducedMotion } from '@/hooks/useInView'; // [BARU]

interface IndeksKepuasanProps {
  data?: BerandaData;
}

export default function IndeksKepuasan({ data = mockBeranda }: IndeksKepuasanProps) {
  // [BARU] Animasi: pantau card, putar ulang tiap masuk layar
  const reduced = usePrefersReducedMotion();
  const { ref: chartRef, inView } = useInView<HTMLDivElement>(0.3);

  const chartData = [
    { name: 'IKM', value: data.ikm.nilai, color: '#1e3a8a' },   // biru tua
    { name: 'IPKP', value: data.ipkp.nilai, color: '#3b82f6' }, // biru sedang
    { name: 'IPAK', value: data.ipak.nilai, color: '#93c5fd' }, // biru muda
  ];

  const indeksList = [
    { label: 'IKM', value: data.ikm, desc: 'Kepuasan Masyarakat', color: '#1e3a8a' },
    { label: 'IPKP', value: data.ipkp, desc: 'Kualitas Pelayanan', color: '#3b82f6' },
    { label: 'IPAK', value: data.ipak, desc: 'Anti Korupsi', color: '#93c5fd' },
  ];

  // 🔥 PERBAIKAN: Custom Tooltip biar cuma ngebaca data asli (value), bukan background track (100)
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      // Filter data: cari bar yang dataKey-nya 'value' (bukan yang nilai 100)
      const realData = payload.find((p: any) => p.dataKey === 'value');
      
      // Kalau ketemu, tampilkan nilainya. Kalau gak ada, fallback ke payload[0]
      const displayValue = realData ? realData.value : payload[0].value;
      
      return (
        <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs font-medium">
          <p className="mb-1 text-gray-300">{label}</p>
          <p className="text-sm font-bold">{Number(displayValue).toFixed(2)} / 100</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary-50 rounded-lg text-primary-600">
            <Star size={20} />
          </div>
          <h2 className="text-lg md:text-xl font-bold text-gray-900">
            Indeks Kepuasan
          </h2>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
          Skala 100
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-6 ml-9">
        Periode {data.survei.periode} · {data.survei.responden} responden
      </p>

      {/* Chart dengan Background Track */}
      {/* [UBAH] ditambah ref={chartRef} untuk memantau kapan masuk layar */}
      <div ref={chartRef} className="h-56 w-full mb-6">
        {/* [UBAH] chart hanya dirender saat card terlihat, jadi batang tumbuh ulang tiap masuk layar */}
        {inView && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              barCategoryGap="30%"
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
              <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
              
              {/* BACKGROUND TRACK (Skala 100) */}
              <Bar dataKey={() => 100} fill="#f1f5f9" radius={[6, 6, 6, 6]} barSize={40} isAnimationActive={false} />
              
              {/* BATANG NILAI SEBENARNYA (Menimpa track) */}
              <Bar 
                dataKey="value" 
                radius={[6, 6, 6, 6]} 
                barSize={40}
                isAnimationActive={!reduced}   // [BARU]
                animationBegin={150}           // [BARU] jeda singkat sebelum batang tumbuh
                animationDuration={1500}
                animationEasing="ease-out"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} className="hover:brightness-110 transition-all duration-300 cursor-pointer" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Nilai per Indeks */}
      <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-5 mt-auto">
        {indeksList.map((item, index) => (
          <div
            key={item.label}
            className="text-center group cursor-default"
            // [BARU] muncul berurutan (fade + naik sedikit) setelah batang mulai tumbuh
            style={{
              opacity: inView || reduced ? 1 : 0,
              transform: inView || reduced ? 'translateY(0)' : 'translateY(16px)',
              transition: inView && !reduced
                ? `opacity 600ms ease-out ${600 + index * 150}ms, transform 600ms ease-out ${600 + index * 150}ms`
                : 'none',
            }}
          >
            <div className="flex items-center justify-center gap-1.5 mb-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full group-hover:scale-125 transition-transform duration-300 shadow-sm"
                style={{ backgroundColor: item.color }}
              ></span>
              <p className="text-xs font-bold text-gray-700">{item.label}</p>
            </div>
            <p className="text-xl font-extrabold text-gray-900 group-hover:text-primary-700 transition-colors">
              {item.value.nilai.toFixed(2)}
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5 mb-2 font-medium">{item.desc}</p>
            <span
              suppressHydrationWarning
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-200"
            >
               Mutu {item.value.mutu}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}