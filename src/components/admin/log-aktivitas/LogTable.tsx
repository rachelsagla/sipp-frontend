'use client';

import { useState, useEffect } from 'react';
import { Trash2, RotateCcw, Search, LogIn, LogOut, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLogAktivitas, getArsipLog, getLogFilters, restoreLog } from '@/lib/api/log-aktivitas';
import DeleteLogModal from './DeleteLogModal';

export default function LogTable({ type, isSuperadmin }: { type: 'aktif' | 'arsip', isSuperadmin: boolean }) {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ admins: [], actions: [], moduls: [] });

  const [search, setSearch] = useState('');
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [selectedModul, setSelectedModul] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: '' });

  useEffect(() => {
    getLogFilters().then(res => setFilters(res)).catch(console.error);
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const params = { search, admin_id: selectedAdmin, modul: selectedModul, action: selectedAction, dari, sampai };
      const res = type === 'aktif' ? await getLogAktivitas(params) : await getArsipLog(params);
      setData(res.data || []);
    } catch (error) {
      toast.error('Gagal memuat log');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [type, selectedAdmin, selectedModul, selectedAction, dari, sampai]);

  const handleReset = () => {
    setSearch(''); setSelectedAdmin(''); setSelectedModul(''); setSelectedAction(''); setDari(''); setSampai('');
  };

  const handleRestore = async (id: string) => {
    try {
      await restoreLog(id);
      toast.success('Log berhasil dipulihkan');
      fetchData();
    } catch (error) {
      toast.error('Gagal memulihkan log');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(/\./g, '.').replace(',', ',');
  };

  // FUNGSI INI SUDAH DISESUAIKAN 100% DENGAN GAMBAR PROTOTYPE
  const getActionBadge = (action: string) => {
    // 1. Badge Login (Hijau)
    if (action?.toLowerCase().includes('login')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#d1fae5] text-[#065f46] text-xs font-medium">
          <LogIn size={14} /> Login
        </span>
      );
    }
    
    // 2. Badge Logout (Abu-abu)
    if (action?.toLowerCase().includes('logout')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f3f4f6] text-[#4b5563] text-xs font-medium">
          <LogOut size={14} /> Logout
        </span>
      );
    }

    // 3. Badge Aksi Lainnya (Sesuai Prototype: Ikon Petir & Teks "Aksi Lainnya")
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f3f4f6] text-[#4b5563] text-xs font-medium">
        <Zap size={14} className="text-gray-500" /> Aksi Lainnya
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-wrap gap-3 items-center shadow-sm">
        <form onSubmit={(e) => { e.preventDefault(); fetchData(); }} className="flex-1 relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Cari deskripsi, admin, atau aksi..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm" />
        </form>
        <select value={selectedAdmin} onChange={e => setSelectedAdmin(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">Semua Admin</option>
          {filters.admins?.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={selectedModul} onChange={e => setSelectedModul(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">Semua Modul</option>
          {filters.moduls?.map((m: any) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={selectedAction} onChange={e => setSelectedAction(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">Semua Aksi</option>
          {filters.actions?.map((a: any) => <option key={a} value={a}>{a}</option>)}
        </select>
        <input type="date" value={dari} onChange={e => setDari(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-500" />
        <input type="date" value={sampai} onChange={e => setSampai(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-500" />
        <button onClick={handleReset} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Reset</button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs tracking-wider border-b border-gray-200">
              <th className="p-4 font-semibold">Waktu</th>
              <th className="p-4 font-semibold">Admin</th>
              <th className="p-4 font-semibold">Aksi</th>
              <th className="p-4 font-semibold">Deskripsi</th>
              <th className="p-4 font-semibold text-center w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? <tr><td colSpan={5} className="p-8 text-center text-gray-500">Memuat data...</td></tr> : data.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-gray-500">Tidak ada data.</td></tr> : data.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="p-4 text-gray-500 whitespace-nowrap">{formatDate(item.created_at)}</td>
                <td className="p-4">
                  <p className="font-semibold text-gray-900 text-sm">{item.admin_name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.admin_role}</p>
                </td>
                <td className="p-4">{getActionBadge(item.action)}</td>
                <td className="p-4 text-gray-700 text-sm">{item.description}</td>
                <td className="p-4 text-center">
                  {isSuperadmin && type === 'aktif' && (
                    <button onClick={() => setDeleteModal({ isOpen: true, id: item.id })} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" title="Hapus Log"><Trash2 size={18} /></button>
                  )}
                  {isSuperadmin && type === 'arsip' && (
                    <button onClick={() => handleRestore(item.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="Pulihkan Log"><RotateCcw size={18} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DeleteLogModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, id: '' })} logId={deleteModal.id} onSuccess={fetchData} />
    </div>
  );
}