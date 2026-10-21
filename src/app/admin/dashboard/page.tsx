'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { 
  FileText, 
  FolderOpen, 
  Grid, 
  MessageSquare, 
  Users, 
  Star, 
  ArrowRight,
  Clock,
  Activity,
  Calendar
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend 
} from 'recharts';

// --- DATA DUMMY UNTUK DASHBOARD ---
const statCards = [
  { title: 'Konten Layanan', value: '4', sub: '8 kategori', icon: FileText },
  { title: 'Dokumen', value: '6', sub: '690 unduhan', icon: FolderOpen },
  { title: 'Aplikasi Portal', value: '6', sub: '6 aktif', icon: Grid },
  { title: 'Pengaduan', value: '9', sub: '1 baru', icon: MessageSquare },
  { title: 'Responden Survei', value: '2', sub: 'Triwulan 3 2026', icon: Users },
];

const ikmData = [
  { name: 'IKM', value: 97.25, color: '#1e3a8a' },
  { name: 'IPKP', value: 97.00, color: '#3b82f6' },
  { name: 'IPAK', value: 96.75, color: '#93c5fd' },
];

const pengaduanStatusData = [
  { name: 'Baru', value: 1, color: '#93c5fd' },
  { name: 'Diproses', value: 3, color: '#3b82f6' },
  { name: 'Selesai', value: 1, color: '#1e40af' },
];

const tingkatKepuasanData = [
  { name: 'Puas', value: 2, color: '#10b981' },
  { name: 'Tidak Puas', value: 1, color: '#ef4444' },
];

const pengaduanKategoriData = [
  { name: 'Keterlambatan Proses K...', puas: 3, tidakPuas: 0, belum: 0 },
  { name: 'Pelayanan Tidak Sesuai...', puas: 0, tidakPuas: 1, belum: 0 },
  { name: 'Keterlambatan Proses P...', puas: 2, tidakPuas: 0, belum: 0 },
  { name: 'Petugas Tidak Profesio...', puas: 0, tidakPuas: 0, belum: 1 },
  { name: 'Kendala Diktat / Penge...', puas: 0, tidakPuas: 0, belum: 1 },
];

const pengaduanTerbaru = [
  { id: 'PG-20261014-X313', status: 'Baru', tgl: '14 Oktober 2026', text: 'begeufwrnowrmmmngrnghwg9oi' },
  { id: 'PG-20261002-C304', status: 'Selesai', tgl: '12 Oktober 2026', text: 'Persyaratan yang diminta di loket berbeda dengan yang di website.' },
  { id: 'PG-20261001-A1B2', status: 'Diproses', tgl: '12 Oktober 2026', text: 'Proses kenaikan pangkat saya sudah 3 minggu belum ada kabar. Mohon dicek.' },
  { id: 'PG-20260929-G7H8', status: 'Diproses', tgl: '09 Oktober 2026', text: 'Jadwal diklat yang saya ikuti bentrok dengan jadwal dinas.' },
  { id: 'PG-20260928-E5F6', status: 'Diproses', tgl: '08 Oktober 2026', text: 'Berkas pensiun ayah saya sudah 2 bulan belum turun SK-nya.' },
];

const aktivitasTerbaru = [
  { admin: 'Super Admin BKPSDM', aksi: 'Admin keluar dari sistem', waktu: '08 Okt 2026, 15.25' },
  { admin: 'Super Admin BKPSDM', aksi: 'Admin berhasil login ke sistem', waktu: '08 Okt 2026, 15.09' },
  { admin: 'Admin BKPSDM', aksi: 'Admin berhasil login ke sistem', waktu: '08 Okt 2026, 15.07' },
  { admin: 'Super Admin BKPSDM', aksi: 'Admin keluar dari sistem', waktu: '08 Okt 2026, 15.06' },
];

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  // Proteksi login di level halaman
  useEffect(() => {
    if (!user) {
      router.push('/admin/login');
    }
  }, [user, router]);

  if (!user) return null; 

  return (
    <div className="space-y-6 pb-12">
      {/* 1. HEADER DASHBOARD */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Beranda Admin</h2>
        <p className="text-sm text-gray-500">Ringkasan data SIPP BKPSDM</p>
      </div>

      {/* 2. 5 KARTU STATISTIK ATAS */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center mb-4">
                <Icon size={20} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. GRAFIK IKM & STATISTIK PENGADUAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grafik IKM */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Star size={20} className="text-blue-600" />
              <h3 className="font-bold text-gray-900">Indeks Kepuasan Pelayanan</h3>
            </div>
            <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded">Skala 100</span>
          </div>
          <p className="text-xs text-gray-500 mb-6">Periode Triwulan 3 2026 · 2 responden</p>
          
          <div className="h-52 w-full mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ikmData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={50}>
                  {ikmData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t pt-4">
            {ikmData.map((item, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <p className="text-xs font-semibold text-gray-700">{item.name}</p>
                </div>
                <p className="text-xl font-bold text-gray-900">{item.value.toFixed(2)}</p>
                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold mt-1 inline-block">Mutu A</span>
              </div>
            ))}
          </div>
        </div>

        {/* Statistik Pengaduan (Donut) */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare size={20} className="text-blue-600" />
              <h3 className="font-bold text-gray-900">Statistik Pengaduan</h3>
            </div>
            <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded">Total 9</span>
          </div>
          <p className="text-xs text-gray-500 mb-2">Ringkasan pengaduan masyarakat & ASN</p>
          
          <div className="flex flex-1 items-center justify-center">
             <div className="relative h-48 w-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pengaduanStatusData} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                      {pengaduanStatusData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold text-gray-900">9</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest">Total</span>
                </div>
             </div>
             
             {/* Legend Kustom */}
             <div className="ml-8 space-y-4">
               {pengaduanStatusData.map((item, idx) => (
                 <div key={idx} className="flex items-center justify-between gap-6">
                   <div className="flex items-center gap-2">
                     <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                     <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                   </div>
                   <span className="text-sm font-bold text-gray-900">{item.value}</span>
                 </div>
               ))}
             </div>
          </div>
          <div className="mt-4 text-right">
             <a href="#" className="text-xs text-blue-600 font-semibold hover:underline">Lihat semua pengaduan &rarr;</a>
          </div>
        </div>
      </div>

      {/* 4. KEPUASAN PENGADUAN & KATEGORI PENGADUAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Tingkat Kepuasan */}
         <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-2">
               <div className="flex items-center gap-2">
                 <Star size={20} className="text-green-500" />
                 <h3 className="font-bold text-gray-900">Tingkat Kepuasan Pengaduan</h3>
               </div>
               <a href="#" className="text-xs text-blue-600 font-semibold">Selengkapnya &rarr;</a>
            </div>
            <p className="text-xs text-gray-500 mb-6">Feedback dari 3 pengadu</p>
            
            <div className="flex items-center justify-center gap-12 flex-1">
               <div className="relative h-40 w-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={tingkatKepuasanData} innerRadius={50} outerRadius={70} dataKey="value">
                        {tingkatKepuasanData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-gray-900">67%</span>
                    <span className="text-[10px] text-gray-500 font-semibold uppercase">Puas</span>
                  </div>
               </div>
               <div className="space-y-4 flex-1 max-w-[200px]">
                  {tingkatKepuasanData.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                           <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                           <span className="text-sm font-semibold">{item.name}</span>
                        </div>
                        <span className="text-sm font-bold">{item.value}</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(item.value / 3) * 100}%`, backgroundColor: item.color }}></div>
                      </div>
                    </div>
                  ))}
                  <p className="text-xs text-gray-400 mt-4 flex items-center gap-1"><Clock size={12}/> 1 pengadu belum memberi feedback</p>
               </div>
            </div>
         </div>

         {/* Pengaduan per Kategori (Bar) */}
         <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-2">
               <div className="flex items-center gap-2">
                 <Activity size={20} className="text-blue-600" />
                 <h3 className="font-bold text-gray-900">Pengaduan per Kategori</h3>
               </div>
               <a href="#" className="text-xs text-blue-600 font-semibold">Selengkapnya &rarr;</a>
            </div>
            <p className="text-xs text-gray-500 mb-4">5 kategori · Top 5</p>
            
            <div className="flex-1 h-48">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={pengaduanKategoriData} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                   <XAxis type="number" hide />
                   <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 9, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                   <Bar dataKey="puas" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                   <Bar dataKey="tidakPuas" stackId="a" fill="#ef4444" />
                   <Bar dataKey="belum" stackId="a" fill="#e5e7eb" radius={[0, 4, 4, 0]} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
            <div className="mt-2 text-right">
               <a href="#" className="text-xs text-blue-600 font-semibold">Lihat per kategori &rarr;</a>
            </div>
         </div>
      </div>

      {/* 5. PENGADUAN TERBARU & AKTIVITAS TERBARU */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Pengaduan Terbaru */}
         <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b pb-2">
              <div className="flex items-center gap-2">
                 <MessageSquare size={18} className="text-blue-600" />
                 <h3 className="font-bold text-gray-900">Pengaduan Terbaru</h3>
              </div>
              <a href="#" className="text-xs font-semibold text-blue-600">Semua &rarr;</a>
            </div>
            <div className="divide-y divide-gray-100">
              {pengaduanTerbaru.map((item, idx) => (
                <div key={idx} className="py-3 flex justify-between items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-500 font-medium">{item.id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.status === 'Baru' ? 'bg-amber-100 text-amber-700' :
                        item.status === 'Diproses' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>{item.status}</span>
                    </div>
                    <p className="text-sm text-gray-800 line-clamp-1">{item.text}</p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{item.tgl}</span>
                </div>
              ))}
            </div>
         </div>

         {/* Aktivitas Terbaru */}
         <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b pb-2">
              <div className="flex items-center gap-2">
                 <Activity size={18} className="text-blue-600" />
                 <h3 className="font-bold text-gray-900">Aktivitas Terbaru</h3>
              </div>
              <a href="#" className="text-xs font-semibold text-blue-600">Semua &rarr;</a>
            </div>
            <div className="divide-y divide-gray-100">
              {aktivitasTerbaru.map((item, idx) => (
                <div key={idx} className="py-3 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mt-1 shrink-0">
                     <Activity size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.admin}</p>
                    <p className="text-xs text-gray-600">{item.aksi}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{item.waktu}</p>
                  </div>
                </div>
              ))}
            </div>
         </div>
      </div>

      {/* 6. PERIODE SURVEI AKTIF */}
      <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
             <Calendar size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
               <h3 className="font-bold text-gray-900 text-lg">Triwulan 3 2026</h3>
               <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Sedang Berjalan</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
               <span className="flex items-center gap-1"><Calendar size={12}/> 01 Juli 2026 &mdash; 30 September 2026</span>
               <span className="flex items-center gap-1"><Users size={12}/> 2 responden</span>
               <span className="flex items-center gap-1"><FileText size={12}/> 14 pertanyaan</span>
            </div>
          </div>
        </div>
        <button className="border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold text-sm px-4 py-2 rounded-lg transition">
          Kelola Survei &rarr;
        </button>
      </div>
    </div>
  );
}