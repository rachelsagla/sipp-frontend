// src/components/beranda/StatistikPengaduan.tsx
'use client';

import { MessageSquare } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip} from 'recharts';
import { BerandaData } from '@/types';
import mockBeranda from '@/lib/mock/beranda.json';

interface StatistikPengaduanProps {
  data?: BerandaData;
}

export default function StatistikPengaduan({ data = mockBeranda }: StatistikPengaduanProps) {
  const total = data.pengaduan.total;

  const chartData = [
    {
      name: 'Baru',
      value: data.pengaduan.baru || 0,
      color: 'var(--color-primary-500)',
      desc: 'Belum ditindaklanjuti',
    },
    {
      name: 'Diproses',
      value: data.pengaduan.diproses || 0,
      color: 'var(--color-primary-800)',
      desc: 'Sedang ditindaklanjuti',
    },
    {
      name: 'Selesai',
      value: data.pengaduan.selesai || 0,
      color: 'var(--color-primary-300)',
      desc: 'Sudah ditangani',
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-2">
          <MessageSquare size={22} className="text-primary-700" />
          <h2 className="text-base md:text-lg font-bold text-gray-900">
            Statistik Pengaduan
          </h2>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary-700">
          Total {total}
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Ringkasan pengaduan masyarakat & ASN
      </p>

      {/* Chart + Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center mt-2">
        {/* Donut */}
        <div className="relative h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                startAngle={90}
                endAngle={-270}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => {
                  const numValue = typeof value === 'number' ? value : Number(value) || 0;
                  const percent = total > 0 ? ((numValue / total) * 100).toFixed(1) : '0.0';
                  return [`${numValue} (${percent}%)`, ''];
                }}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '13px',
                  padding: '8px 12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
                labelStyle={{ display: 'none' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-xl font-bold text-gray-900">{total}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Total
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          {chartData.map((item) => {
            const percent =
              total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0';
            return (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="font-semibold text-gray-900 text-sm">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-bold text-gray-900 text-sm">
                    {item.value}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-1 ml-4.5">
                  {item.desc}
                </p>
                <div className="ml-4.5 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: item.color,
                      }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 w-12 text-right">
                    {percent}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}