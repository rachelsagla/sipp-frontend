//src\components\beranda\IndeksKepuasan.tsx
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

interface IndeksKepuasanProps {
  data?: BerandaData;
}

export default function IndeksKepuasan({ data = mockBeranda }: IndeksKepuasanProps) {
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

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-2">
          <Star size={22} className="text-blue-600" />
          <h2 className="text-lg md:text-xl font-bold text-gray-900">
            Indeks Kepuasan Pelayanan
          </h2>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600">
          Skala 100
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Periode {data.survei.periode} · {data.survei.responden} responden
      </p>

      {/* Chart */}
      <div className="h-52 w-full mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            barCategoryGap="30%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 13 }}
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: '#f3f4f6' }}
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '13px',
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={45}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Nilai per Indeks */}
      <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-4 mt-auto">
        {indeksList.map((item) => (
          <div key={item.label} className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: item.color }}
              ></span>
              <p className="text-xs font-semibold text-gray-700">
                {item.label}
              </p>
            </div>
            <p className="text-lg md:text-xl font-bold text-gray-900">
              {item.value.nilai.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500 mt-0.5 mb-2">{item.desc}</p>
            <span
              suppressHydrationWarning
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700"
              >
               Mutu {item.value.mutu}
          </span>
          </div>
        ))}
      </div>
    </div>
  );
}