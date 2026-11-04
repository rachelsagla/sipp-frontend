'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Eye, Send, ThumbsUp, ThumbsDown, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDaftarPengaduanAdmin } from '@/lib/api/pengaduan';
import DetailModal from './DetailModal';
import ForwardModal from './ForwardModal';

export default function DaftarPengaduanTab() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // State untuk Modal
  const [selectedPengaduan, setSelectedPengaduan] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isForwardOpen, setIsForwardOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await getDaftarPengaduanAdmin({ search, status: statusFilter });
      setData(res?.data?.data || res?.data || res || []);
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
    const rows = data.map((item) => [
      item.kode_tiket || '-',
      item.kategori?.nama_kategori || '-',
      item.status || '-',
      item.status_kepuasan || '-',
      item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `Data_Pengaduan_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const counts = {
    baru: data.filter((d) => d?.status === 'baru').length,
    diteruskan: data.filter((d) => d?.status === 'baru_diteruskan').length,
    diproses: data.filter((d) => d?.status === 'diproses').length,
    menunggu: data.filter((d) => d?.status === 'menunggu_konfirmasi').length,
    selesai: data.filter((d) => d?.status === 'selesai').length,
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'baru': return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">Baru</span>;
      case 'baru_diteruskan': return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">Diteruskan</span>;
      case 'diproses': return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Diproses</span>;
      case 'menunggu_konfirmasi': return <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">Menunggu Konfirmasi</span>;
      case 'selesai': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Selesai</span>;
      default: return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* 5 Card Ringkasan */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
          <div className="p-2 bg-gray-100 rounded-lg text-gray-600"><RefreshCw size={20} /></div>
          <div><p className="text-xs text-gray-500">Baru</p><p className="text-xl font-bold">{counts.baru}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg text-purple-600"><Send size={20} /></div>
          <div><p className="text-xs text-gray-500">Baru Diteruskan</p><p className="text-xl font-bold">{counts.diteruskan}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Eye size={20} /></div>
          <div><p className="text-xs text-gray-500">Diproses</p><p className="text-xl font-bold">{counts.diproses}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg text-orange-600"><Filter size={20} /></div>
          <div><p className="text-xs text-gray-500">Menunggu Konfirmasi</p><p className="text-xl font-bold">{counts.menunggu}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
          <div className="p-2 bg-green-100 rounded-lg text-green-600"><ThumbsUp size={20} /></div>
          <div><p className="text-xs text-gray-500">Selesai</p><p className="text-xl font-bold">{counts.selesai}</p></div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row gap-3 items-center">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text" placeholder="Cari kode tiket atau isi..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          />
        </form>
        <select
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="baru_diteruskan">Baru Diteruskan</option>
          <option value="diproses">Diproses</option>
          <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
          <option value="selesai">Selesai</option>
        </select>
        <button onClick={handleReset} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Reset</button>
        <button onClick={handleExport} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
          <Download size={16} /> Export
        </button>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
              <th className="p-4 font-semibold">Kode Tiket</th>
              <th className="p-4 font-semibold">Kategori</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-center">Kepuasan</th>
              <th className="p-4 font-semibold">Tanggal</th>
              <th className="p-4 font-semibold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {isLoading ? (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">Memuat data...</td></tr>
            ) : data?.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">Tidak ada pengaduan ditemukan.</td></tr>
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
                     item?.status_kepuasan === 'tidak_puas' ? <ThumbsDown className="text-red-500 mx-auto" size={18} /> : 
                     <span className="text-gray-400">-</span>}
                  </td>
                  <td className="p-4 text-gray-500">
                    {item?.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => { setSelectedPengaduan(item); setIsDetailOpen(true); }}
                        className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors" title="Lihat Detail"
                      >
                        <Eye size={18} />
                      </button>
                      {item?.status === 'baru' && (
                        <button
                          onClick={() => { setSelectedPengaduan(item); setIsForwardOpen(true); }}
                          className="p-2 text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors" title="Teruskan ke Operator"
                        >
                          <Send size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Detail */}
      {isDetailOpen && (
        <DetailModal 
          isOpen={isDetailOpen} 
          onClose={() => setIsDetailOpen(false)} 
          pengaduanId={selectedPengaduan?.id} 
        />
      )}

      {/* Modal Forward */}
      {isForwardOpen && (
        <ForwardModal 
          isOpen={isForwardOpen} 
          onClose={() => setIsForwardOpen(false)} 
          pengaduan={selectedPengaduan} 
          onSuccess={fetchData} 
        />
      )}
    </div>
  );
}