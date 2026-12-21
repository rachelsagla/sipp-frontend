// src\components\operator\pengaduan\DaftarPengaduanOperatorTab.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, RefreshCw, Eye, ThumbsUp, ThumbsDown, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import OperatorDetailModal from './OperatorDetailModal';
import PengaduanBaruPopup from './PengaduanBaruPopup';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function DaftarPengaduanOperatorTab() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [selectedPengaduan, setSelectedPengaduan] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // State untuk Antrean Popup
  const [newQueue, setNewQueue] = useState<any[]>([]);

  // 🆕 State khusus untuk Pop-up (Agar sesuai dengan kontrak asli komponen popup)
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupData, setPopupData] = useState<any[]>([]);
  const popupSudahDicek = useRef(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/operator/pengaduan', { params: { search, status: statusFilter } });
      const resultData = res?.data?.data || res?.data || res || [];
      setData(resultData);

      // 🆕 LOGIKA: Pop-up tugas baru dicek sekali setiap halaman ini dibuka (sama seperti admin),
      // tidak muncul lagi saat data di-refresh setelah membuka/membalas pengaduan.
      if (!popupSudahDicek.current) {
        popupSudahDicek.current = true;
        const tugasBaru = resultData.filter((item: any) => item.status === 'baru_diteruskan');
        if (tugasBaru.length > 0) {
          setPopupData(tugasBaru);
          setIsPopupOpen(true);
        }
      }

    } catch (error) {
      toast.error('Gagal memuat daftar pengaduan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleReset = () => {
    setSearch('');
    setStatusFilter('');
    fetchData();
  };

  const handleExport = () => {
    if (data.length === 0) return toast.error('Tidak ada data untuk diexport');
    const headers = ['Kode Tiket', 'Kategori', 'Status', 'Kepuasan', 'Tanggal'];
    const rows = data.map((item: any) => [
      item.kode_tiket || '-',
      item.kategori?.nama_kategori || '-',
      item.status || '-',
      item.status_kepuasan || '-',
      item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `Data_Pengaduan_Operator_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const counts = {
    baru: data.filter((d: any) => d?.status === 'baru').length,
    diteruskan: data.filter((d: any) => d?.status === 'baru_diteruskan').length,
    diproses: data.filter((d: any) => d?.status === 'diproses').length,
    menunggu: data.filter((d: any) => d?.status === 'menunggu_konfirmasi').length,
    selesai: data.filter((d: any) => d?.status === 'selesai' && !d?.is_auto_closed).length,
    otomatis: data.filter((d: any) => d?.is_auto_closed).length,
  };

  const getStatusBadge = (status: string, isAutoClosed?: boolean) => {
    if (isAutoClosed) return <span className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-xs font-semibold">Ditutup Otomatis</span>;
    switch (status?.toLowerCase()) {
      case 'baru': return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-semibold">Baru</span>;
      case 'baru_diteruskan': return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-semibold">Tugas Baru</span>;
      case 'diproses': return <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-semibold">Diproses</span>;
      case 'menunggu_konfirmasi': return <span className="px-2 py-1 bg-warning-100 text-warning-700 rounded text-xs font-semibold">Menunggu Konfirmasi</span>;
      case 'selesai': return <span className="px-2 py-1 bg-success-100 text-success-700 rounded text-xs font-semibold">Selesai</span>;
      default: return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-semibold">{status}</span>;
    }
  };

  // Tambah N hari kerja (Senin-Jumat), sesuai aturan auto-close backend
  const tambahHariKerja = (mulai: Date, hari: number) => {
    const d = new Date(mulai);
    let sisa = hari;
    while (sisa > 0) {
      d.setDate(d.getDate() + 1);
      const hariKe = d.getDay();
      if (hariKe !== 0 && hariKe !== 6) sisa--;
    }
    return d;
  };

  // Hitung sisa hari kerja (Senin-Jumat) dari sekarang sampai batas; Sabtu/Minggu tidak dihitung
  const hitungSisaHariKerja = (batas: Date) => {
    const d = new Date();
    let sisa = 0;
    while (d < batas) {
      d.setDate(d.getDate() + 1);
      const hariKe = d.getDay();
      if (hariKe !== 0 && hariKe !== 6) sisa++;
    }
    return sisa;
  };

  // Sama dengan "Sisa auto-selesai" di halaman detail; kalau API list belum mengirim menunggu_konfirmasi_sejak, tampil aturan umum
  const getSisaAutoSelesai = (item: any) => {
    if (!item?.menunggu_konfirmasi_sejak) return '2 hari kerja';
    const batas = tambahHariKerja(new Date(item.menunggu_konfirmasi_sejak), 2);
    if (batas.getTime() < new Date().getTime()) return 'Segera ditutup';
    return `${hitungSisaHariKerja(batas)} hari kerja`;
  };

  // Fungsi untuk menerima data dari Popup
  const handleBukaDetailFromPopup = (item: any, queue: any[] = []) => {
    setSelectedPengaduan(item);
    setNewQueue(queue || []); 
    setIsDetailOpen(true);
    setIsPopupOpen(false); // 🆕 Tutup popup saat membuka detail
  };

  // Fungsi untuk lanjut ke antrean berikutnya (Tandai & Berikutnya)
  const handleNextDetail = () => {
    const currentIndex = newQueue.findIndex(q => q?.id === selectedPengaduan?.id);
    if (currentIndex !== -1 && currentIndex < newQueue.length - 1) {
      setSelectedPengaduan(newQueue[currentIndex + 1]);
    } else {
      setIsDetailOpen(false);
      setNewQueue([]);
      toast.success('Semua pengaduan baru telah selesai dibaca.');
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* 6 Card Ringkasan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500"><RefreshCw size={20}/></div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Baru</p>
              <p className="text-xl font-bold text-gray-800">{counts.baru}</p>
            </div>
          </Card>
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600"><RefreshCw size={20}/></div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Baru Diteruskan</p>
              <p className="text-xl font-bold text-gray-800">{counts.diteruskan}</p>
            </div>
          </Card>
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600"><Eye size={20}/></div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Diproses</p>
              <p className="text-xl font-bold text-gray-800">{counts.diproses}</p>
            </div>
          </Card>
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-warning-50 flex items-center justify-center text-warning-600"><RefreshCw size={20}/></div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Menunggu Konfirmasi</p>
              <p className="text-xl font-bold text-gray-800">{counts.menunggu}</p>
            </div>
          </Card>
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-success-50 flex items-center justify-center text-success-600"><ThumbsUp size={20}/></div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Selesai</p>
              <p className="text-xl font-bold text-gray-800">{counts.selesai}</p>
            </div>
          </Card>
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500"><RefreshCw size={20}/></div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Ditutup Otomatis</p>
              <p className="text-xl font-bold text-gray-800">{counts.otomatis}</p>
            </div>
          </Card>
        </div>

        {/* Filter Bar */}
        <Card padding="sm" className="flex flex-wrap gap-4 items-center">
          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari kode tiket atau isi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-600 focus:outline-none"
            />
          </form>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-600 bg-white focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="baru_diteruskan">Tugas Baru</option>
            <option value="diproses">Diproses</option>
            <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
            <option value="selesai">Selesai</option>
          </select>
          {/* <Button variant="outline" onClick={handleReset}>
            <RefreshCw size={16} /> Reset
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download size={16} /> Export
          </Button> */}
        </Card>

        {/* Tabel Data */}
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 font-semibold text-gray-600">Kode Tiket</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Kategori</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Status</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Kepuasan</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Tanggal Masuk</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Memuat data...</td></tr>
                ) : data?.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Tidak ada pengaduan ditemukan.</td></tr>
                ) : (
                  data?.map((item: any) => (
                    <tr key={item?.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-medium text-gray-900">{item?.kode_tiket || '-'}</td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{item?.kategori?.nama_kategori || '-'}</p>
                        <p className="text-xs text-gray-500">{item?.bidang?.nama_bidang || item?.kategori?.bidang?.nama_bidang || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(item?.status, item?.is_auto_closed)}
                        {item?.status === 'menunggu_konfirmasi' && (
                          <p className="text-[10px] text-warning-500 mt-1">Auto-selesai: {getSisaAutoSelesai(item)}</p>
                        )}
                      </td>
                      
                      <td className="px-6 py-4">
                        {item?.status_kepuasan === 'puas' ? (
                          <ThumbsUp className="text-success-500" size={18} />
                        ) : item?.status_kepuasan === 'tidak_puas' ? (
                          <ThumbsDown className="text-danger-500" size={18} />
                        ) : (
                          '-'
                        )}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {item?.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => { setSelectedPengaduan(item); setNewQueue([]); setIsDetailOpen(true); }}
                          className="p-2 text-primary-700 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                          title="Lihat Detail"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* MODAL DETAIL */}
      <OperatorDetailModal
        isOpen={isDetailOpen}
        onClose={() => { setIsDetailOpen(false); setNewQueue([]); }}
        pengaduanId={selectedPengaduan?.id}
        onRefresh={fetchData}
        onNext={newQueue?.length > 0 ? handleNextDetail : undefined} 
      />

      {/* POPUP NOTIFIKASI UNTUK OPERATOR (Sesuai kontrak asli, props lengkap) */}
      <PengaduanBaruPopup
        isOpen={isPopupOpen}
        dataBaru={popupData}
        onClose={() => setIsPopupOpen(false)}
        onBukaDetail={handleBukaDetailFromPopup}
      />
    </>
  );
}