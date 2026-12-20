// src/components/beranda/StatistikPengaduan.tsx
'use client';

import { memo, useMemo } from 'react'; // [BARU]
import { MessageSquare } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { BerandaData } from '@/types';
import mockBeranda from '@/lib/mock/beranda.json';
import { useInView, usePrefersReducedMotion, useCountUp } from '@/hooks/useInView';

interface StatistikPengaduanProps {
  data?: BerandaData;
}

// [BARU] Donat dipisah jadi komponen sendiri + memo.
// Tujuannya: saat angka tengah menghitung naik (render ulang tiap frame),
// donat TIDAK ikut dirender ulang, jadi animasi Recharts tidak ter-reset dan jadi mulus.
const DonutChart = memo(function DonutChart({
  pieData,
  chartTotal,
  reduced,
}: {
  pieData: { name: string; value: number; color: string; desc: string }[];
  chartTotal: number;
  reduced: boolean;
}) {
  return (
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
          isAnimationActive={!reduced}
          animationBegin={0}
          animationDuration={1500}
          animationEasing="ease-out"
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
  );
});

export default function StatistikPengaduan({ data = mockBeranda }: StatistikPengaduanProps) {
  const total = data.pengaduan.total;

  const baru = data.pengaduan.baru || 0;
  const diproses = data.pengaduan.diproses || 0;
  const selesai = data.pengaduan.selesai || 0;

  // [UBAH] dibungkus useMemo: hanya dihitung ulang kalau angkanya berubah
  const chartData = useMemo(
    () => [
      // Menggunakan Primary-900 untuk warna gelap
      { name: 'Baru', value: baru, color: '#1e3a8a', desc: 'Belum ditindaklanjuti' },
      // Menggunakan Primary-500 untuk warna sedang
      { name: 'Diproses', value: diproses, color: '#3b82f6', desc: 'Sedang ditindaklanjuti' },
      // Menggunakan Primary-300 untuk warna terang
      { name: 'Selesai', value: selesai, color: '#93c5fd', desc: 'Sudah ditangani' },
    ],
    [baru, diproses, selesai]
  );

  // Fungsi untuk menghitung total dari data yang valid (untuk persentase)
  const chartTotal = chartData.reduce((acc, curr) => acc + curr.value, 0);

  // Segmen bernilai 0 tidak digambar supaya tidak ada celah kosong; jika semua 0, tampilkan cincin abu-abu
  // [UBAH] dibungkus useMemo supaya referensi array stabil (penting agar animasi tidak ter-reset)
  const pieData = useMemo(
    () =>
      chartTotal > 0
        ? chartData.filter((d) => d.value > 0)
        : [{ name: 'Kosong', value: 1, color: '#e5e7eb', desc: '' }],
    [chartData, chartTotal]
  );

  // Animasi: pantau card, putar ulang tiap masuk layar
  const reduced = usePrefersReducedMotion();
  const { ref: donutRef, inView } = useInView<HTMLDivElement>(0.3);
  const animatedTotal = useCountUp(chartTotal, inView, 1500, reduced); // angka tengah menghitung naik

  // [BARU] Kunci berisi nilai data. Kalau data baru masuk dan angkanya beda,
  // donat dipasang ulang sehingga animasi melingkar main lagi dari kosong.
  const donutKey = `${baru}-${diproses}-${selesai}`;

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
        <div ref={donutRef} className="relative w-full max-w-[240px] h-[220px] mx-auto mb-2">
          {/* [UBAH] chart dipindah ke komponen DonutChart (memo), diberi key data */}
          {inView && (
            <DonutChart
              key={donutKey}
              pieData={pieData}
              chartTotal={chartTotal}
              reduced={reduced}
            />
          )}

          {/* Teks Total di Tengah */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="flex flex-col items-center justify-center w-32 h-32 rounded-full bg-slate-50 shadow-sm">
              <p className="text-xs font-medium text-gray-500">Total</p>
              <p className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight tabular-nums">{animatedTotal}</p>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Pengaduan</p>
            </div>
          </div>
        </div>

        {/* Legend Modern (Kotak-kotak) */}
        <div className="grid grid-cols-3 gap-3 w-full mt-auto pt-6">
          {chartData.map((item, index) => {
            const percent = chartTotal > 0 ? ((item.value / chartTotal) * 100).toFixed(1) : '0.0';
            return (
              <div 
                key={item.name} 
                className="flex flex-col items-center text-center bg-slate-50 border border-gray-100 p-3 rounded-xl hover:bg-slate-100 hover:border-gray-200 transition-colors cursor-default"
                // muncul berurutan (fade + naik sedikit) setelah donat mulai berputar
                style={{
                  opacity: inView || reduced ? 1 : 0,
                  transform: inView || reduced ? 'translateY(0)' : 'translateY(16px)',
                  transition: inView && !reduced
                    ? `opacity 600ms ease-out ${500 + index * 150}ms, transform 600ms ease-out ${500 + index * 150}ms, background-color 150ms, border-color 150ms`
                    : 'none',
                }}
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