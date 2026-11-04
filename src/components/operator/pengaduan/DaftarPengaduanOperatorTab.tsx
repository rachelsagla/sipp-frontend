'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Eye, ThumbsUp, Download, Info, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDaftarPengaduanOperator } from '@/lib/api/pengaduan';
import OperatorDetailModal from './OperatorDetailModal';
import PengaduanBaruPopup from './PengaduanBaruPopup';

export default function DaftarPengaduanOperatorTab() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [selectedPengaduan, setSelectedPengaduan] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [dataBaru, setDataBaru] = useState<any[]>([]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await getDaftarPengaduanOperator({ search, status: statusFilter });
      const resultData = res?.data?.data || res?.data || res || [];
      setData(resultData);

      const newTasks = resultData.filter((d: any) => d.status === 'baru_diteruskan');
      if (newTasks.length > 0) {
        setDataBaru(newTasks);
        setIsPopupOpen(true);
      }
    } catch (error) {
      toast.error('Gagal memuat daftar tugas.');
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

  // FUNGSI EXPORT KE EXCEL / CSV
  const handleExport = () => {
    if (data.length === 0) return toast.error('Tidak ada data untuk diexport');
    
    const headers = ['Kode Tiket', 'Kategori', 'Bidang', 'Status', 'Kepuasan', 'Tanggal Masuk'];
    const rows = data.map((item) => [
      item.kode_tiket || '-',
      item.kategori?.nama_kategori || '-',
      item.kategori?.bidang?.nama_bidang || '-',
      item.status || '-',
      item.status_kepuasan || '-',
      item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + 
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Tugas_Pengaduan_Operator_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Data berhasil di-export!');
  };

  const counts = {
    baru: data.filter((d) => d?.status === 'baru').length,
    diteruskan: data.filter((d) => d?.status === 'baru_diteruskan').length,
    diproses: data.filter((d) => d?.status === 'diproses').length,
    menunggu: data.filter((d) => d?.status === 'menunggu_konfirmasi').length,
    selesai: data.filter((d) => d?.status === 'selesai').length,
  };

  const getStatusBadge = (status: string) => {
    let badge;
    switch (status?.toLowerCase()) {
      case 'baru': badge = <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">Baru</span>; break;
      case 'baru_diteruskan': badge = <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">Tugas Baru</span>; break;
      case 'diproses': badge = <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Diproses</span>; break;
      case 'menunggu_konfirmasi': badge = <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">Menunggu Konfirmasi</span>; break;
      case 'selesai': badge = <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Selesai</span>; break;
      default: badge = <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">{status}</span>;
    }

    return (
      <div className="flex flex-col items-start gap-1">
        {badge}
        {status === 'menunggu_konfirmasi' && (
          <span className="text-[10px] text-orange-500 font-medium">Auto-selesai: 5 hari</span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-center gap-2 text-sm text-blue-800">
        <Info size={16} />
        <span>Anda login sebagai <strong>Operator</strong> — hanya melihat pengaduan yang ditugaskan ke bidang Anda.</span>
      </div>

      {/* 5 Card Statistik */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-gray-100 rounded-lg text-gray-600"><RefreshCw size={20} /></div>
          <div><p className="text-xs text-gray-500 font-medium mb-0.5">Baru</p><p className="text-2xl font-bold text-gray-900">{counts.baru}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-purple-100 rounded-lg text-purple-600"><RefreshCw size={20} /></div>
          <div><p className="text-xs text-gray-500 font-medium mb-0.5">Baru Diteruskan</p><p className="text-2xl font-bold text-gray-900">{counts.diteruskan}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-blue-100 rounded-lg text-blue-600"><Eye size={20} /></div>
          <div><p className="text-xs text-gray-500 font-medium mb-0.5">Diproses</p><p className="text-2xl font-bold text-gray-900">{counts.diproses}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-orange-100 rounded-lg text-orange-600"><Filter size={20} /></div>
          <div><p className="text-xs text-gray-500 font-medium mb-0.5">Menunggu Konfirmasi</p><p className="text-2xl font-bold text-gray-900">{counts.menunggu}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 bg-green-100 rounded-lg text-green-600"><ThumbsUp size={20} /></div>
          <div><p className="text-xs text-gray-500 font-medium mb-0.5">Selesai</p><p className="text-2xl font-bold text-gray-900">{counts.selesai}</p></div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col xl:flex-row gap-3 items-center">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text" placeholder="Cari kode tiket atau isi..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0088cc] focus:border-[#0088cc]"
          />
        </form>
        <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#0088cc] bg-white min-w-[150px] w-full xl:w-auto text-gray-600">
          <option>Semua Kategori</option>
        </select>
        <select
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#0088cc] bg-white min-w-[150px] w-full xl:w-auto text-gray-600"
        >
          <option value="">Semua Status</option>
          <option value="baru_diteruskan">Tugas Baru</option>
          <option value="diproses">Diproses</option>
          <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
          <option value="selesai">Selesai</option>
        </select>
        <button onClick={handleReset} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 w-full xl:w-auto text-gray-700 transition-colors">Reset</button>
        {/* TOMBOL EXPORT SUDAH DIPASANG FUNGSINYA */}
        <button onClick={handleExport} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center justify-center gap-2 w-full xl:w-auto text-gray-700 transition-colors">
          <Download size={16} /> Export
        </button>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold">Kode Tiket</th>
                <th className="p-4 font-semibold">Kategori</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-center">Kepuasan</th>
                <th className="p-4 font-semibold">Tanggal Masuk</th>
                <th className="p-4 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {isLoading ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Memuat data...</td></tr>
              ) : data?.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Tidak ada tugas saat ini.</td></tr>
              ) : (
                data?.map((item: any) => (
                  <tr key={item?.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono font-semibold text-gray-900">{item?.kode_tiket || '-'}</td>
                    <td className="p-4">
                      <p className="font-medium text-gray-800">{item?.kategori?.nama_kategori || '-'}</p>
                      <p className="text-xs text-gray-500">{item?.kategori?.bidang?.nama_bidang || '-'}</p>
                    </td>
                    <td className="p-4">{getStatusBadge(item?.status)}</td>
                    <td className="p-4 text-center">
                      {item?.status_kepuasan === 'puas' ? <ThumbsUp className="text-green-500 mx-auto" size={18} /> : 
                       item?.status_kepuasan === 'tidak_puas' ? <XCircle className="text-red-500 mx-auto" size={18} /> : 
                       <span className="text-gray-400">-</span>}
                    </td>
                    <td className="p-4 text-gray-500">
                      {item?.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => { setSelectedPengaduan(item); setIsDetailOpen(true); }}
                        className="p-2 text-[#0088cc] hover:bg-blue-50 rounded-lg transition-colors" title="Buka Tugas"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && data.length > 0 && (
          <div className="p-4 border-t border-gray-200 flex justify-between items-center text-sm text-gray-500 bg-white">
            <span>Menampilkan {data.length} dari {data.length} entri</span>
            <div className="flex gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 text-xs" disabled>Sebelumnya</button>
              <button className="px-3 py-1 bg-[#0088cc] text-white rounded-md text-xs">1</button>
              <button className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50 text-xs">Selanjutnya</button>
            </div>
          </div>
        )}
      </div>

      <PengaduanBaruPopup 
        isOpen={isPopupOpen}
        dataBaru={dataBaru}
        onClose={() => setIsPopupOpen(false)}
        onBukaDetail={(item: any) => {
          setSelectedPengaduan(item);
          setIsDetailOpen(true);
          setIsPopupOpen(false);
        }}
      />

      {isDetailOpen && (
        <OperatorDetailModal 
          isOpen={isDetailOpen} 
          onClose={() => setIsDetailOpen(false)} 
          pengaduanId={selectedPengaduan?.id} 
          onRefresh={fetchData}
        />
      )}
    </div>
  );
}