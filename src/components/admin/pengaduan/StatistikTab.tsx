// src/components/admin/pengaduan/StatistikTab.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { MessageSquare, ThumbsUp, ThumbsDown, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';
import { getDaftarPengaduanAdmin } from '@/lib/api/pengaduan';
import { CHART_COLORS } from '@/lib/constants';
import Card from '@/components/ui/Card';

export default function StatistikTab() {
  const [data, setData] = useState<any[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    getDaftarPengaduanAdmin().then((res) => setData(res?.data?.data || res?.data || res || [])).catch(console.error);
  }, []);

  const { stats, pieData, barData, tableData } = useMemo(() => {
    const filtered = (data || []).filter((item) => {
      if (!startDate && !endDate) return true;
      const itemDate = new Date(item.created_at).getTime();
      const start = startDate ? new Date(startDate).getTime() : 0;
      const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : Infinity;
      return itemDate >= start && itemDate <= end;
    });

    let puas = 0, tidak = 0, belum = 0, otomatis = 0;
    const mapBar: Record<string, any> = {};
    const mapTable: Record<string, any> = {};

    filtered.forEach((d) => {
      if (d.status_kepuasan === 'puas') puas++;
      else if (d.status_kepuasan === 'tidak_puas') tidak++;
      else if (d.is_auto_closed) otomatis++;
      else belum++;

      const kat = d.kategori?.nama_kategori || 'Lainnya';
      if (!mapBar[kat]) mapBar[kat] = { name: kat, Puas: 0, 'Tidak Puas': 0, 'Belum Feedback': 0, 'Ditutup Otomatis': 0 };
      if (!mapTable[kat]) mapTable[kat] = { name: kat, total: 0, puas: 0, tidak: 0, belum: 0, otomatis: 0 };

      mapTable[kat].total++;
      if (d.status_kepuasan === 'puas') { mapBar[kat].Puas++; mapTable[kat].puas++; }
      else if (d.status_kepuasan === 'tidak_puas') { mapBar[kat]['Tidak Puas']++; mapTable[kat].tidak++; }
      else if (d.is_auto_closed) { mapBar[kat]['Ditutup Otomatis']++; mapTable[kat].otomatis++; }
      else { mapBar[kat]['Belum Feedback']++; mapTable[kat].belum++; }
    });

    const totalFeedback = puas + tidak;
    const persentasePuas = totalFeedback > 0 ? Math.round((puas / totalFeedback) * 100) : 0;
    const persentaseTidak = totalFeedback > 0 ? Math.round((tidak / totalFeedback) * 100) : 0;
    
    return {
      stats: { total: filtered.length, puas, tidak, belum, otomatis, persentasePuas, persentaseTidak, totalFeedback },
      pieData: [
        { name: 'Puas', value: puas, color: CHART_COLORS.success },
        { name: 'Tidak Puas', value: tidak, color: CHART_COLORS.danger },
        { name: 'Belum Feedback', value: belum, color: CHART_COLORS.grid },
        { name: 'Ditutup Otomatis', value: otomatis, color: '#9ca3af' },
      ].filter(d => d.value > 0),
      barData: Object.values(mapBar).slice(0, 5),
      tableData: Object.values(mapTable).sort((a: any, b: any) => b.total - a.total)
    };
  }, [data, startDate, endDate]);

  return (
    <div className="space-y-6">
      <Card padding="sm" className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex gap-4 w-full sm:w-auto">
          <div className="flex-1"><label className="block text-xs text-gray-500 mb-1">Dari Tanggal</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600" /></div>
          <div className="flex-1"><label className="block text-xs text-gray-500 mb-1">Sampai Tanggal</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600" /></div>
        </div>
        <button onClick={() => { setStartDate(''); setEndDate(''); }} className="px-4 py-2 mt-4 sm:mt-0 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 w-full sm:w-auto transition-colors">Reset Filter</button>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card padding="sm" className="flex items-center gap-4">
          <div className="p-3 bg-primary-50 text-primary-700 rounded-lg"><MessageSquare size={24} /></div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Total Pengaduan</p>
            <p className="text-xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">semua status</p>
          </div>
        </Card>
        <Card padding="sm" className="flex items-center gap-4">
          <div className="p-3 bg-success-50 text-success-600 rounded-lg"><ThumbsUp size={24} /></div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Puas</p>
            <p className="text-xl font-bold text-gray-900">{stats.puas}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{stats.persentasePuas}% dari feedback</p>
          </div>
        </Card>
        <Card padding="sm" className="flex items-center gap-4">
          <div className="p-3 bg-danger-50 text-danger-600 rounded-lg"><ThumbsDown size={24} /></div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Tidak Puas</p>
            <p className="text-xl font-bold text-gray-900">{stats.tidak}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{stats.persentaseTidak}% dari feedback</p>
          </div>
        </Card>
        <Card padding="sm" className="flex items-center gap-4">
          <div className="p-3 bg-info-50 text-info-600 rounded-lg"><TrendingUp size={24} /></div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Tingkat Kepuasan</p>
            <p className="text-xl font-bold text-gray-900">{stats.persentasePuas}%</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{stats.totalFeedback} feedback masuk</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="md">
          <h3 className="font-bold text-gray-800 mb-6">Distribusi Kepuasan</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card padding="md">
          <h3 className="font-bold text-gray-800 mb-6">Pengaduan per Kategori</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Puas" stackId="a" fill={CHART_COLORS.success} />
                <Bar dataKey="Tidak Puas" stackId="a" fill={CHART_COLORS.danger} />
                <Bar dataKey="Belum Feedback" stackId="a" fill={CHART_COLORS.grid} />
                <Bar dataKey="Ditutup Otomatis" stackId="a" fill="#9ca3af" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800">Detail per Kategori</h3>
          <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-1 rounded-md">{tableData.length} kategori</span>
        </div>
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-white text-gray-500 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold w-12 text-center">No</th>
              <th className="p-4 font-semibold">Kategori</th>
              <th className="p-4 font-semibold text-center">Total</th>
              <th className="p-4 font-semibold text-center text-success-600">Puas</th>
              <th className="p-4 font-semibold text-center text-danger-600">Tidak Puas</th>
              <th className="p-4 font-semibold text-center text-gray-500">Belum Feedback</th>
              <th className="p-4 font-semibold text-center text-gray-500">Ditutup Otomatis</th>
              <th className="p-4 font-semibold">% Puas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tableData.map((item: any, i: number) => {
              const feedback = item.puas + item.tidak;
              
              // PERBAIKAN UX: Jika belum ada feedback, tampilkan strip. Jika ada, hitung persentase.
              const persen = feedback > 0 ? Math.round((item.puas / feedback) * 100) : 0;
              const hasFeedback = feedback > 0;

              return (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="p-4 text-center text-gray-500">{i + 1}</td>
                  <td className="p-4 font-medium text-gray-800">{item.name}</td>
                  <td className="p-4 text-center font-bold">{item.total}</td>
                  <td className="p-4 text-center text-success-600 font-semibold">{item.puas || '-'}</td>
                  <td className="p-4 text-center text-danger-600 font-semibold">{item.tidak || '-'}</td>
                  <td className="p-4 text-center text-gray-500 font-semibold">{item.belum || '-'}</td>
                  <td className="p-4 text-center text-gray-500 font-semibold">{item.otomatis || '-'}</td>
                  <td className="p-4 flex items-center gap-3">
                    {hasFeedback ? (
                      <>
                        <span className="text-xs font-bold w-8">{persen}%</span>
                        <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-success-600 h-2 rounded-full" style={{ width: `${persen}%` }}></div>
                        </div>
                      </>
                    ) : (
                      <span className="text-xs font-medium text-gray-400 italic">Belum ada data</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {tableData.length === 0 && (
              <tr><td colSpan={8} className="p-8 text-center text-gray-500">Belum ada data pengaduan.</td></tr>
            )}
          </tbody>
        </table>
        <div className="p-4 border-t border-gray-200 text-xs text-gray-500">
          Data difilter berdasarkan tanggal. Total {stats.total} pengaduan.
        </div>
      </Card>
    </div>
  );
}