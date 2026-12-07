// src/app/admin/dashboard/page.tsx
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { getDashboardAdmin } from '@/lib/api/dashboard';
import { getDaftarPengaduanAdmin } from '@/lib/api/pengaduan';
import api from '@/lib/axios';
import { 
  FileText, FolderOpen, Grid, MessageSquare, Users, Star, 
  Activity, Calendar, ArrowRight
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell,
  PieChart, Pie
} from 'recharts';

const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(date);
};

// Fungsi bantuan untuk menentukan mutu dan warna 
const getMutuInfo = (skor: number) => {
  if (skor >= 88.31) return { huruf: "A", className: "bg-success-100 text-success-600" };
  if (skor >= 76.61) return { huruf: "B", className: "bg-primary-100 text-primary-600" };
  if (skor >= 65.00) return { huruf: "C", className: "bg-warning-100 text-warning-600" };
  return { huruf: "D", className: "bg-danger-100 text-danger-700" };
};

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [activeRespondenCount, setActiveRespondenCount] = useState(0);
  const [pengaduanList, setPengaduanList] = useState<any[]>([]);

  useEffect(() => {
    if (!user) router.push('/admin/login');
  }, [user, router]);

  useEffect(() => {
    if (user) {
      getDashboardAdmin()
        .then((res) => {
          setData(res);
          if (res.periode_aktif && res.periode_aktif.id) {
            api.get(`/admin/survei/hasil?periode_id=${res.periode_aktif.id}`)
              .then((resHasil) => {
                setActiveRespondenCount(resHasil.data?.data?.ringkasan?.total_responden || 0);
              })
              .catch(console.error);
          }
        })
        .catch((err) => console.error("Gagal load API:", err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      getDaftarPengaduanAdmin()
        .then((resPengaduan) => {
          const list = resPengaduan?.data?.data || resPengaduan?.data || resPengaduan || [];
          setPengaduanList(list);
        })
        .catch((err) => {
          console.error("Gagal load data pengaduan untuk chart:", err);
          setPengaduanList([]); 
        });
    }
  }, [user]);

  const pengaduanKategoriData = useMemo(() => {
    if (!pengaduanList || pengaduanList.length === 0) return [];
    const map: Record<string, any> = {};
    pengaduanList.forEach((p: any) => {
      const kat = p.kategori?.nama_kategori || 'Lainnya';
      if (!map[kat]) map[kat] = { name: kat, puas: 0, tidakPuas: 0, belum: 0 };
      
      if (p.status_kepuasan === 'puas') map[kat].puas++;
      else if (p.status_kepuasan === 'tidak_puas') map[kat].tidakPuas++;
      else map[kat].belum++;
    });
    
    return Object.values(map)
      .sort((a: any, b: any) => (b.puas + b.tidakPuas + b.belum) - (a.puas + a.tidakPuas + a.belum))
      .slice(0, 5);
  }, [pengaduanList]);

  const filteredLogTerbaru = useMemo(() => {
    if (!data?.log_terbaru) return [];
    if (user?.role === 'admin') {
      return data.log_terbaru.filter((log: any) => {
        const destructiveVerbs = ['delete', 'force_delete', 'restore'];
        const verb = log.verb || (log.action ? log.action.split('.').pop() : '');
        
        if (log.admin_role === 'superadmin' && destructiveVerbs.includes(verb)) {
          return false;
        }
        return true;
      });
    }
    return data.log_terbaru;
  }, [data?.log_terbaru, user?.role]);

  if (!user) return null;
  if (loading) return <div className="p-8 text-center text-gray-500">Memuat data dashboard...</div>;
  if (!data) return <div className="p-8 text-center text-danger-500">Gagal memuat data.</div>;

  const statCards = [
    { title: 'Konten Layanan', value: data.stat_cards?.layanan?.total || 0, sub: `${data.stat_cards?.layanan?.kategori || 0} kategori`, icon: FileText },
    { title: 'Dokumen', value: data.stat_cards?.dokumen?.total || 0, sub: `${data.stat_cards?.dokumen?.total_unduhan || 0} unduhan`, icon: FolderOpen },
    { title: 'Aplikasi Portal', value: data.stat_cards?.portal?.total || 0, sub: `${data.stat_cards?.portal?.aktif || 0} aktif`, icon: Grid },
    { title: 'Pengaduan', value: data.stat_cards?.pengaduan?.total || 0, sub: `${data.stat_cards?.pengaduan?.baru || 0} baru${data.stat_cards?.pengaduan?.stale > 0 ? ` · ${data.stat_cards.pengaduan.stale} tertunda` : ''}`, icon: MessageSquare },
    { title: 'Responden Survei', value: activeRespondenCount, sub: 'Responden Periode Aktif', icon: Users },
  ];

  const ikmData = [
    { name: 'IKM', value: Number(data.survei?.indeks?.ikm) || 0, color: 'var(--color-primary-900)' },
    { name: 'IPKP', value: Number(data.survei?.indeks?.ipkp) || 0, color: 'var(--color-primary-500)' },
    { name: 'IPAK', value: Number(data.survei?.indeks?.ipak) || 0, color: 'var(--color-primary-300)' },
  ];

  const totalPengaduan = data.pengaduan?.total || 0;
  const baru = data.pengaduan?.per_status?.baru || 0;
  const selesai = data.pengaduan?.per_status?.selesai || 0;
  const diprosesAPI = data.pengaduan?.per_status?.diproses || 0;
  const ditutupOtomatis = data.pengaduan?.penutupan?.ditutup_otomatis || 0;
  const selesaiFeedback = Math.max(selesai - ditutupOtomatis, 0);
  
  const sisa = totalPengaduan - baru - selesai;
  const diprosesFinal = Math.max(diprosesAPI, sisa > 0 ? sisa : 0);

  const pengaduanStatusData = [
    { name: 'Baru', value: baru, color: 'var(--color-primary-300)' },
    { name: 'Diproses', value: diprosesFinal, color: 'var(--color-primary-500)' },
    { name: 'Selesai', value: selesaiFeedback, color: 'var(--color-primary-800)' },
    { name: 'Ditutup Otomatis', value: ditutupOtomatis, color: 'var(--color-gray-400)' },
  ];

  const tingkatKepuasanData = [
    { name: 'Puas', value: data.pengaduan?.kepuasan?.puas || 0, color: 'var(--color-success-500)' },
    { name: 'Tidak Puas', value: data.pengaduan?.kepuasan?.tidak_puas || 0, color: 'var(--color-danger-500)' },
  ];

  return (
    <div className="-mt-6 px-8 pb-6 max-w-7xl mx-auto space-y-6 relative">
      <div className="mb-2 flex justify-between items-center mt-2">
        <h2 className="text-xl font-bold text-gray-900">Beranda Admin</h2>
              </div>

      {/*  KARTU STATISTIK */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-primary-600 flex items-center justify-center mb-4">
              <card.icon size={20} className="text-white" />
            </div>
            <p className="text-xs text-gray-500 font-medium">{card.title}</p>
            <p className="text-xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* GRAFIK IKM & PENGADUAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grafik IKM */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Star size={20} className="text-primary-600" />
              <h3 className="font-bold text-gray-900">Indeks Kepuasan Pelayanan</h3>
            </div>
            
            <Link 
              href="/admin/survei" 
              className="group flex items-center gap-1.5 text-xs font-semibold bg-primary-50 text-primary-600 px-3 py-1.5 rounded-full hover:bg-primary-100 active:scale-95 transition-all duration-200"
            >
              Lihat Detail
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <p className="text-xs text-gray-500 mb-6">
            {data.periode_aktif ? `Periode ${data.periode_aktif.nama}` : 'Belum ada periode aktif'}
          </p>
          
          <div className="h-52 w-full mb-4 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ikmData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={50}>
                  {ikmData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t pt-4">
            {ikmData.map((item, index) => {
              // Ambil info mutu berdasarkan skor
              const mutuInfo = getMutuInfo(item.value);
              
              return (
                <div key={index} className="text-center">
                  <p className="text-lg font-bold text-gray-900">{item.value.toFixed(2)}</p>
                  
                  {item.value > 0 ? (
                    <span className={`text-xs px-2 py-0.5 rounded font-bold mt-1 inline-block ${mutuInfo.className}`}>
                      Mutu {mutuInfo.huruf}
                    </span>
                  ) : (
                    <span className="text-2xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-bold mt-1 inline-block">
                      -
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Statistik Pengaduan */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare size={20} className="text-primary-600" />
              <h3 className="font-bold text-gray-900">Statistik Pengaduan</h3>
            </div>
            
            <Link 
              href="/admin/pengaduan" 
              className="group flex items-center gap-1.5 text-xs font-semibold bg-primary-50 text-primary-600 px-3 py-1.5 rounded-full hover:bg-primary-100 active:scale-95 transition-all duration-200"
            >
              Lihat Semua
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          
          <div className="flex flex-1 items-center justify-center mt-4">
             <div className="relative h-48 w-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pengaduanStatusData} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                      {pengaduanStatusData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-bold text-gray-900">{data.pengaduan?.total || 0}</span>
                  <span className="text-2xs text-gray-500 uppercase tracking-widest">Total</span>
                </div>
             </div>
             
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
        </div>
      </div>

      {/* TINGKAT KEPUASAN & PENGADUAN PER KATEGORI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tingkat Kepuasan */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Star size={20} className="text-success-500" />
              <h3 className="font-bold text-gray-900">Tingkat Kepuasan Pengaduan</h3>
            </div>
            
            <Link 
              href="/admin/pengaduan" 
              className="group flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-800 transition-colors"
            >
              Selengkapnya
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <p className="text-xs text-gray-500 mb-6">Feedback dari {data.pengaduan?.kepuasan?.puas + data.pengaduan?.kepuasan?.tidak_puas || 0} pengadu</p>
          
          <div className="flex items-center justify-center gap-12 flex-1">
             <div className="relative h-40 w-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={tingkatKepuasanData} innerRadius={50} outerRadius={70} dataKey="value">
                      {tingkatKepuasanData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-lg font-bold text-gray-900">{data.pengaduan?.kepuasan?.persen_puas || 0}%</span>
                  <span className="text-2xs text-gray-500 font-semibold uppercase">Puas</span>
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
                      <div className="h-full rounded-full" style={{ width: `${item.value > 0 ? (item.value / (data.pengaduan?.kepuasan?.puas + data.pengaduan?.kepuasan?.tidak_puas || 1)) * 100 : 0}%`, backgroundColor: item.color }}></div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Pengaduan per Kategori */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Activity size={20} className="text-primary-600" />
              <h3 className="font-bold text-gray-900">Pengaduan per Kategori</h3>
            </div>
            
            <Link 
              href="/admin/pengaduan" 
              className="group flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-800 transition-colors"
            >
              Selengkapnya
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <p className="text-xs text-gray-500 mb-4">5 kategori · Top 5</p>
          
          <div className="flex-1 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pengaduanKategoriData} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 9, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <Bar dataKey="puas" stackId="a" fill="var(--color-success-500)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="tidakPuas" stackId="a" fill="var(--color-danger-500)" />
                <Bar dataKey="belum" stackId="a" fill="var(--color-gray-200)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* PENGADUAN TERBARU & AKTIVITAS TERBARU */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pengaduan Terbaru */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-4 border-b pb-2">
            <div className="flex items-center gap-2">
               <MessageSquare size={18} className="text-primary-600" />
               <h3 className="font-bold text-gray-900">Pengaduan Terbaru</h3>
            </div>
            
            <Link 
              href="/admin/pengaduan" 
              className="group flex items-center gap-1.5 text-xs font-semibold bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full hover:bg-gray-100 active:scale-95 transition-all duration-200"
            >
              Semua
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {data.pengaduan_terbaru?.length > 0 ? (
              data.pengaduan_terbaru.map((item: any, idx: number) => (
                <div key={idx} className="py-3 flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-500 font-medium">{item.kode_tiket || item.id}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        item.is_auto_closed ? 'bg-gray-100 text-gray-600' :
                        item.status === 'baru' ? 'bg-warning-100 text-warning-700' :
                        item.status === 'diproses' ? 'bg-primary-100 text-primary-700' : 'bg-success-100 text-success-700'
                      }`}>{item.is_auto_closed ? 'ditutup otomatis' : item.status}</span>
                    </div>
                    <p className="text-sm text-gray-800 line-clamp-1 break-all">{item.isi_pengaduan || item.text}</p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">{formatDate(item.created_at)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">Belum ada pengaduan.</p>
            )}
          </div>
        </div>

        {/* Aktivitas Terbaru */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-4 border-b pb-2">
            <div className="flex items-center gap-2">
               <Activity size={18} className="text-primary-600" />
               <h3 className="font-bold text-gray-900">Aktivitas Terbaru</h3>
            </div>
            
            <Link 
              href="/admin/log-aktivitas" 
              className="group flex items-center gap-1.5 text-xs font-semibold bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full hover:bg-gray-100 active:scale-95 transition-all duration-200"
            >
              Semua
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {filteredLogTerbaru.length > 0 ? ( 
              filteredLogTerbaru.map((item: any, idx: number) => ( 
                <div key={idx} className="py-3 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 mt-1 shrink-0">
                     <Activity size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{item.admin_name || item.admin || 'Admin'}</p>
                    <p className="text-xs text-gray-600 break-words">{item.description || item.action || item.aksi}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(item.created_at)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">Belum ada aktivitas.</p>
            )}
          </div>
        </div>
      </div>

      {/* PERIODE SURVEI AKTIF */}
      <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
             <Calendar size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
               <h3 className="font-bold text-gray-900 text-base">
                 {data.periode_aktif ? data.periode_aktif.nama : 'Tidak Ada Periode Aktif'}
               </h3>
               {data.periode_aktif && (
                 <span className="bg-success-100 text-success-600 text-xs font-bold px-2 py-0.5 rounded uppercase">Sedang Berjalan</span>
               )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {data.periode_aktif ? `${data.periode_aktif.tanggal_mulai} - ${data.periode_aktif.tanggal_selesai}` : 'Belum ada survei yang dibuka'}
            </p>
          </div>
        </div>
        
        <Link 
          href="/admin/survei" 
          className="group flex items-center gap-2 border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300 font-semibold text-sm px-5 py-2.5 rounded-full transition-all duration-200 active:scale-95 shadow-sm"
        >
          Kelola Survei
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-gray-400 group-hover:text-primary-600" />
        </Link>
      </div>
    </div>
  );
}