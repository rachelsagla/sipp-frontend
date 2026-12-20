// src/components/admin/pengaduan/DaftarPengaduanTab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Send, ThumbsUp, ThumbsDown } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/axios';
import DetailModal from './DetailModal';
import ForwardModal from './ForwardModal';
import PengaduanBaruPopup from '@/components/pengaduan/PengaduanBaruPopup';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function DaftarPengaduanTab() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [selectedPengaduan, setSelectedPengaduan] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isForwardOpen, setIsForwardOpen] = useState(false);

  const [newQueue, setNewQueue] = useState<any[]>([]);

  const [userRole, setUserRole] = useState<'admin' | 'superadmin'>('admin');
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user?.role) setUserRole(user.role);
      } catch (e) {}
    }
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/pengaduan', { params: { search, status: statusFilter } });
      const resultData = res?.data?.data || res?.data || res || [];
      setData(resultData);
    } catch (error) {
      showToast.error({ message: 'Gagal memuat daftar pengaduan.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
      case 'baru_diteruskan': return <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-semibold">Diteruskan</span>;
      case 'diproses': return <span className="px-2 py-1 bg-warning-100 text-warning-700 rounded text-xs font-semibold">Diproses</span>;
      case 'menunggu_konfirmasi': return <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-semibold">Menunggu Konfirmasi</span>;
      case 'selesai': return <span className="px-2 py-1 bg-success-100 text-success-700 rounded text-xs font-semibold">Selesai</span>;
      default: return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-semibold">{status}</span>;
    }
  };

  // Batas auto close: 2 hari kerja (Senin-Jumat) sejak pengaduan dibuat, sesuai docs API
  const getBatasAutoClose = (createdAt?: string) => {
    if (!createdAt) return null;
    const batas = new Date(createdAt);
    let sisa = 2;
    while (sisa > 0) {
      batas.setDate(batas.getDate() + 1);
      const hari = batas.getDay();
      if (hari !== 0 && hari !== 6) sisa--;
    }
    return batas;
  };

  const handleForwardFromDetail = (item: any) => {
    setIsDetailOpen(false); 
    setSelectedPengaduan(item); 
    setIsForwardOpen(true); 
  };

  const handleBukaDetailFromPopup = (item: any, queue: any[]) => {
    setSelectedPengaduan(item);
    setNewQueue(queue); 
    setIsDetailOpen(true);
  };

  const handleNextDetail = () => {
    const currentIndex = newQueue.findIndex(q => q?.id === selectedPengaduan?.id);
    
    if (currentIndex !== -1 && currentIndex < newQueue.length - 1) {
      setSelectedPengaduan(newQueue[currentIndex + 1]);
    } else {
      setIsDetailOpen(false);
      setNewQueue([]);
      showToast.success({ message: 'Semua pengaduan baru telah selesai dibaca.' });
    }
  };

  // Setelah berhasil meneruskan, lanjut membuka pengaduan berikutnya di antrean (bila ada)
  const handleLanjutAntrean = () => {
    if (newQueue.length === 0) return;
    const currentIndex = newQueue.findIndex(q => q?.id === selectedPengaduan?.id);

    if (currentIndex === -1) {
      setNewQueue([]);
      return;
    }

    if (currentIndex < newQueue.length - 1) {
      const berikutnya = newQueue[currentIndex + 1];
      setSelectedPengaduan(berikutnya);
      // Beri tahu dulu ada pengaduan lain, lalu beri jeda singkat sebelum detailnya terbuka
      showToast.success({
        title: 'Pengaduan Berikutnya',
        message: `Pengaduan ${currentIndex + 2} dari ${newQueue.length}${berikutnya?.kode_tiket ? ` — ${berikutnya.kode_tiket}` : ''}`,
      });
      setTimeout(() => setIsDetailOpen(true), 800);
    } else {
      setNewQueue([]);
      showToast.success({ message: 'Semua pengaduan baru telah selesai dibaca.' });
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card padding="sm" className="flex flex-col justify-between">
            <p className="text-sm text-gray-500 mb-1 leading-tight">Baru</p>
            <p className="text-xl font-bold text-gray-800">{counts.baru}</p>
          </Card>
          <Card padding="sm" className="flex flex-col justify-between">
            <p className="text-sm text-gray-500 mb-1 leading-tight">Diteruskan</p>
            <p className="text-xl font-bold text-gray-800">{counts.diteruskan}</p>
          </Card>
          <Card padding="sm" className="flex flex-col justify-between">
            <p className="text-sm text-gray-500 mb-1 leading-tight">Diproses</p>
            <p className="text-xl font-bold text-gray-800">{counts.diproses}</p>
          </Card>
          <Card padding="sm" className="flex flex-col justify-between">
            <p className="text-sm text-gray-500 mb-1 leading-tight">Menunggu Konfirmasi</p>
            <p className="text-xl font-bold text-gray-800">{counts.menunggu}</p>
          </Card>
          <Card padding="sm" className="flex flex-col justify-between">
            <p className="text-sm text-gray-500 mb-1 leading-tight">Selesai</p>
            <p className="text-xl font-bold text-gray-800">{counts.selesai}</p>
          </Card>
          <Card padding="sm" className="flex flex-col justify-between">
            <p className="text-sm text-gray-500 mb-1 leading-tight">Ditutup Otomatis</p>
            <p className="text-xl font-bold text-gray-800">{counts.otomatis}</p>
          </Card>
        </div>

        <Card padding="sm" className="flex flex-wrap gap-4 items-center">
          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari kode tiket..."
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
            <option value="baru">Baru</option>
            <option value="baru_diteruskan">Baru Diteruskan</option>
            <option value="diproses">Diproses</option>
            <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
            <option value="selesai">Selesai</option>
          </select>
          {/* <Button variant="outline" onClick={handleReset}>
            <RefreshCw size={16} /> Reset
          </Button> */}
        </Card>

        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 font-semibold text-gray-600">Kode Tiket</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Kategori</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Status</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Kepuasan</th>
                  <th className="px-6 py-3 font-semibold text-gray-600">Tanggal</th>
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
                        <p className="text-xs text-gray-500">{item?.kategori?.bidang?.nama_bidang || item?.bidang?.nama_bidang || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(item?.status, item?.is_auto_closed)}
                        {item?.is_auto_closed && item?.close_type === 'auto_baru' && (
                          <p className="mt-1 text-xs text-gray-500">Tidak diteruskan ke operator dalam 2 hari kerja</p>
                        )}
                        {item?.is_auto_closed && item?.close_type === 'auto_konfirmasi' && (
                          <p className="mt-1 text-xs text-gray-500">Tidak ada konfirmasi dalam 2 hari kerja</p>
                        )}
                        {item?.status === 'baru' && !item?.is_auto_closed && getBatasAutoClose(item?.created_at) && (
                          <p className="mt-1 text-xs text-gray-500">
                            Ditutup otomatis{' '}
                            {getBatasAutoClose(item?.created_at)!.toLocaleString('id-ID', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}{' '}
                            jika tidak diteruskan
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {item?.status_kepuasan === 'puas' ? <ThumbsUp className="text-success-500" size={18} /> : 
                         item?.status_kepuasan === 'tidak_puas' ? <ThumbsDown className="text-danger-500" size={18} /> : '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {item?.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setSelectedPengaduan(item); setNewQueue([]); setIsDetailOpen(true); }}
                            className="p-2 text-primary-700 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                            title="Lihat Detail"
                          >
                            <Eye size={16} />
                          </button>
                          {item?.status === 'baru' && (
                            <button
                              onClick={() => { setSelectedPengaduan(item); setIsForwardOpen(true); }}
                              className="p-2 text-primary-700 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                              title="Teruskan ke Operator"
                            >
                              <Send size={16} />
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
        </Card>
      </div>

      <DetailModal
        isOpen={isDetailOpen}
        onClose={() => { setIsDetailOpen(false); setNewQueue([]); }}
        pengaduanId={selectedPengaduan?.id}
        onForward={handleForwardFromDetail}
        onNext={newQueue.length > 0 ? handleNextDetail : undefined}
      />

      <ForwardModal
        isOpen={isForwardOpen}
        onClose={() => setIsForwardOpen(false)}
        pengaduan={selectedPengaduan}
        onSuccess={() => { fetchData(); handleLanjutAntrean(); }}
      />

      <PengaduanBaruPopup
        role={userRole}
        onBukaDetail={handleBukaDetailFromPopup}
      />
    </>
  );
} 