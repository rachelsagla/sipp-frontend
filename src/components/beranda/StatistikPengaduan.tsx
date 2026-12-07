// src/components/beranda/StatistikPengaduan.tsx
'use client';

import { MessageSquare } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { BerandaData } from '@/types';
import mockBeranda from '@/lib/mock/beranda.json';

interface StatistikPengaduanProps {
  data?: BerandaData;
}

export default function StatistikPengaduan({ data = mockBeranda }: StatistikPengaduanProps) {
  const total = data.pengaduan.total;

  const chartData = [
    // Menggunakan Primary-900 untuk warna gelap
    { name: 'Baru', value: data.pengaduan.baru || 0, color: '#1e3a8a', desc: 'Belum ditindaklanjuti' }, 
    // Menggunakan Primary-500 untuk warna sedang
    { name: 'Diproses', value: data.pengaduan.diproses || 0, color: '#3b82f6', desc: 'Sedang ditindaklanjuti' }, 
    // Menggunakan Primary-300 untuk warna terang
    { name: 'Selesai', value: data.pengaduan.selesai || 0, color: '#93c5fd', desc: 'Sudah ditangani' }, 
  ];

  // Fungsi untuk menghitung total dari data yang valid (untuk persentase)
  const chartTotal = chartData.reduce((acc, curr) => acc + curr.value, 0);

  // Segmen bernilai 0 tidak digambar supaya tidak ada celah kosong; jika semua 0, tampilkan cincin abu-abu
  const pieData =
    chartTotal > 0
      ? chartData.filter((d) => d.value > 0)
      : [{ name: 'Kosong', value: 1, color: '#e5e7eb', desc: '' }];

  return (
    // h-full biar tinggi card-nya otomatis nyamain card sebelah kiri (Indeks Kepuasan)
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col h-full hover:shadow-lg transition-all duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary-50 rounded-lg text-primary-700">
            <MessageSquare size={20} />
          </div>
          <h2 className="text-lg md:text-xl font-bold text-gray-900">
            Statistik Pengaduan
          </h2>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary-700">
          Total {total}
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-2 ml-9">
        Ringkasan pengaduan masyarakat & ASN
      </p>

      {/* Konten Utama (flex-1 biar ngisi ruang kosong) */}
      <div className="flex-1 flex flex-col justify-center items-center w-full mt-4">

        {/* Donut Chart Area */}
        <div className="relative w-full max-w-[240px] h-[220px] mx-auto mb-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                startAngle={90}
                endAngle={-270}
                innerRadius={72}
                outerRadius={102}
                paddingAngle={pieData.length > 1 ? 5 : 0}
                dataKey="value"
                stroke="none"
                animationDuration={1500}
                cornerRadius={10}
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    className="hover:opacity-80 transition-opacity duration-300 cursor-pointer outline-none"
                  />
                ))}
              </Pie>
              {chartTotal > 0 && (
                <Tooltip
                  formatter={(value: any) => {
                    const numValue = typeof value === 'number' ? value : Number(value) || 0;
                    const percent = chartTotal > 0 ? ((numValue / chartTotal) * 100).toFixed(1) : '0.0';
                    return [`${numValue} (${percent}%)`, ''];
                  }}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    padding: '8px 12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
                  }}
                  labelStyle={{ display: 'none' }}
                  itemStyle={{ color: '#fff' }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          {/* Teks Total di Tengah */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="flex flex-col items-center justify-center w-32 h-32 rounded-full bg-slate-50 shadow-sm">
              <p className="text-xs font-medium text-gray-500">Total</p>
              <p className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">{chartTotal}</p>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Pengaduan</p>
            </div>
          </div>
        </div>

        {/* Legend Modern (Kotak-kotak) */}
        <div className="grid grid-cols-3 gap-3 w-full mt-auto pt-6">
          {chartData.map((item) => {
            const percent = chartTotal > 0 ? ((item.value / chartTotal) * 100).toFixed(1) : '0.0';
            return (
              <div 
                key={item.name} 
                className="flex flex-col items-center text-center bg-slate-50 border border-gray-100 p-3 rounded-xl hover:bg-slate-100 hover:border-gray-200 transition-colors cursor-default"
              >
                {/* Titik Warna & Nama */}
                <div className="flex items-center gap-1.5 mb-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span className="font-semibold text-gray-600 text-[11px] uppercase tracking-wide">
                    {item.name}
                  </span>
                </div>
                
                {/* Angka Persentase */}
                <span className="font-extrabold text-gray-900 text-xl leading-none mb-1">
                  {percent}%
                </span>
                
                {/* Jumlah Tiket */}
                <span className="text-[10px] font-medium text-gray-400">
                  {item.value} Tiket
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}