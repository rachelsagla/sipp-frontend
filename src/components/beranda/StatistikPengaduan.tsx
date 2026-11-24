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
    { name: 'Baru', value: data.pengaduan.baru || 0, color: '#3b82f6', desc: 'Belum ditindaklanjuti' }, // Primary-500
    { name: 'Diproses', value: data.pengaduan.diproses || 0, color: '#1e3a8a', desc: 'Sedang ditindaklanjuti' }, // Primary-900
    { name: 'Selesai', value: data.pengaduan.selesai || 0, color: '#93c5fd', desc: 'Sudah ditangani' }, // Primary-300
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-lg transition-all duration-300">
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
      <p className="text-sm text-gray-500 mb-6 ml-9">
        Ringkasan pengaduan masyarakat & ASN
      </p>

      {/* Chart + Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center mt-2">
        
        {/* Donut Tipis & Elegan */}
        <div className="relative h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={55} // Donat lebih tipis
                outerRadius={75}
                paddingAngle={4} // Jarak antar potongan
                dataKey="value"
                startAngle={90}
                endAngle={-270}
                animationDuration={1500}
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    className="hover:opacity-80 transition-opacity duration-300 cursor-pointer outline-none" 
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: any) => {
                  const numValue = typeof value === 'number' ? value : Number(value) || 0;
                  const percent = total > 0 ? ((numValue / total) * 100).toFixed(1) : '0.0';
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
            </PieChart>
          </ResponsiveContainer>
          
          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-3xl font-extrabold text-gray-900">{total}</p>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
              Total
            </p>
          </div>
        </div>

        {/* Legend Modern */}
        <div className="space-y-4">
          {chartData.map((item) => {
            const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0';
            return (
              <div key={item.name} className="group cursor-default">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full group-hover:scale-125 transition-transform duration-300 shadow-sm"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="font-bold text-gray-800 text-sm">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-extrabold text-gray-900 text-sm">
                    {item.value}
                  </span>
                </div>
                
                {/* Progress Bar Solid */}
                <div className="ml-5 flex items-center gap-3">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out group-hover:brightness-110"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: item.color,
                      }}
                    ></div>
                  </div>
                  <span className="text-xs font-bold text-gray-500 w-10 text-right">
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