  'use client';

  import { useEffect, useState } from 'react';
  import { useRouter } from 'next/navigation';
  import Link from 'next/link';
  import { useAuthStore } from '@/store/authStore';
  import { getDashboardAdmin } from '@/lib/api/dashboard';
  import { 
    FileText, FolderOpen, Grid, MessageSquare, Users, Star, 
    Activity, Calendar 
  } from 'lucide-react';
  import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell,
    PieChart, Pie
  } from 'recharts';

  export default function DashboardPage() {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
      if (!user) router.push('/admin/login');
    }, [user, router]);

    useEffect(() => {
      if (user) {
        getDashboardAdmin()
          .then((res: any) => setData(res))
          .catch((err: any) => console.error("Gagal load API:", err))
          .finally(() => setLoading(false));
      }
    }, [user]);

    if (!user) return null;
    if (loading) return <div className="p-8 text-center text-gray-500">Memuat data dashboard...</div>;
    if (!data) return <div className="p-8 text-center text-red-500">Gagal memuat data.</div>;

    // --- MAPPING DATA DARI API ---
    const statCards = [
      { title: 'Konten Layanan', value: data.stat_cards?.layanan?.total || 0, sub: `${data.stat_cards?.layanan?.kategori || 0} kategori`, icon: FileText },
      { title: 'Dokumen', value: data.stat_cards?.dokumen?.total || 0, sub: `${data.stat_cards?.dokumen?.total_unduhan || 0} unduhan`, icon: FolderOpen },
      { title: 'Aplikasi Portal', value: data.stat_cards?.portal?.total || 0, sub: `${data.stat_cards?.portal?.aktif || 0} aktif`, icon: Grid },
      { title: 'Pengaduan', value: data.stat_cards?.pengaduan?.total || 0, sub: `${data.stat_cards?.pengaduan?.baru || 0} baru`, icon: MessageSquare },
      { title: 'Responden Survei', value: data.stat_cards?.responden?.total || 0, sub: 'Total responden', icon: Users },
    ];

    const ikmData = [
      { name: 'IKM', value: data.survei?.indeks?.ikm || 0, color: '#1e3a8a' },
      { name: 'IPKP', value: data.survei?.indeks?.ipkp || 0, color: '#3b82f6' },
      { name: 'IPAK', value: data.survei?.indeks?.ipak || 0, color: '#93c5fd' },
    ];

    const pengaduanStatusData = [
      { name: 'Baru', value: data.pengaduan?.per_status?.baru || 0, color: '#93c5fd' },
      { name: 'Diproses', value: data.pengaduan?.per_status?.diproses || 0, color: '#3b82f6' },
      { name: 'Selesai', value: data.pengaduan?.per_status?.selesai || 0, color: '#1e40af' },
    ];

    const tingkatKepuasanData = [
      { name: 'Puas', value: data.pengaduan?.kepuasan?.puas || 0, color: '#10b981' },
      { name: 'Tidak Puas', value: data.pengaduan?.kepuasan?.tidak_puas || 0, color: '#ef4444' },
    ];

    return (
      <div className="space-y-6 pb-12">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Beranda Admin</h2>
          <p className="text-sm text-gray-500">Ringkasan data SIPP BKPSDM</p>
        </div>

        {/* 5 KARTU STATISTIK */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map((card, idx) => (
            <div key={idx} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center mb-4">
                <card.icon size={20} className="text-white" />
              </div>
              <p className="text-xs text-gray-500 font-medium">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* GRAFIK IKM & PENGADUAN */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star size={20} className="text-blue-600" />
                <h3 className="font-bold text-gray-900">Indeks Kepuasan Pelayanan</h3>
              </div>
              <Link href="/admin/survei" className="text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded">Lihat Detail &rarr;</Link>
            </div>
            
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
              {ikmData.map((item, index) => (
                <div key={index} className="text-center">
                  <p className="text-xl font-bold text-gray-900">{item.value.toFixed(2)}</p>
                  <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold mt-1 inline-block">Mutu A</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageSquare size={20} className="text-blue-600" />
                <h3 className="font-bold text-gray-900">Statistik Pengaduan</h3>
              </div>
              <Link href="/admin/pengaduan" className="text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded">Lihat Semua &rarr;</Link>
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
                    <span className="text-2xl font-bold text-gray-900">{data.pengaduan?.total || 0}</span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest">Total</span>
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

        {/* TINGKAT KEPUASAN & AKTIVITAS TERBARU */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Star size={20} className="text-green-500" />
                <h3 className="font-bold text-gray-900">Tingkat Kepuasan Pengaduan</h3>
              </div>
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
                    <span className="text-xl font-bold text-gray-900">{data.pengaduan?.kepuasan?.persen_puas || 0}%</span>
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
                    </div>
                  ))}
                  <p className="text-xs text-gray-400 mt-4">1 pengadu belum memberi feedback</p>
              </div>
            </div>
          </div>

          {/* AKTIVITAS TERBARU (Log Terbaru) */}
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b pb-2">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-blue-600" />
                <h3 className="font-bold text-gray-900">Aktivitas Terbaru</h3>
              </div>
              <Link href="/admin/log-aktivitas" className="text-xs font-semibold text-blue-600">Semua &rarr;</Link>
            </div>
            
            {data.log_terbaru?.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {data.log_terbaru.map((item: any, idx: number) => (
                  <div key={idx} className="py-3 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mt-1 shrink-0"><Activity size={14} /></div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.admin || 'Admin'}</p>
                      <p className="text-xs text-gray-600">{item.aksi || item.action}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{item.waktu || item.created_at}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-8">Belum ada aktivitas.</p>
            )}
          </div>
        </div>

        {/* PERIODE SURVEI AKTIF */}
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-lg">
                  {data.periode_aktif ? data.periode_aktif.nama : 'Tidak Ada Periode Aktif'}
                </h3>
                {data.periode_aktif && (
                  <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Sedang Berjalan</span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {data.periode_aktif ? `${data.periode_aktif.tanggal_mulai} - ${data.periode_aktif.tanggal_selesai}` : 'Belum ada survei yang dibuka'}
              </p>
            </div>
          </div>
          <Link href="/admin/survei" className="border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold text-sm px-4 py-2 rounded-lg transition">
            Kelola Survei &rarr;
          </Link>
        </div>
      </div>
    );
  }