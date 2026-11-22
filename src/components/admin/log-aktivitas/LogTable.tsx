// src/components/admin/log-aktivitas/LogTable.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, RotateCcw, Search, Zap, LogIn, LogOut, 
  Plus, Edit, FileText, AlertCircle, XCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getLogAktivitas, getArsipLog, getLogFilters, restoreLog } from '@/lib/api/log-aktivitas';
import DeleteLogModal from './DeleteLogModal';
import { useAuthStore } from '@/store/authStore';

export default function LogTable({ type, isSuperadmin }: { type: 'aktif' | 'arsip', isSuperadmin: boolean }) {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<any>({ admins: [], actions: [], moduls: [] });

  const [search, setSearch] = useState('');
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [selectedModul, setSelectedModul] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: '' });

  const { user } = useAuthStore();

  useEffect(() => {
    getLogFilters()
      .then(res => {
        const filterData = res?.data || res;
        setFilters({
          admins: filterData?.admins || [],
          actions: filterData?.actions || [],
          moduls: filterData?.moduls || [],
        });
      })
      .catch(console.error);
  }, []);

  const uniqueAdmins = useMemo(() => {
    if (!Array.isArray(filters.admins)) return [];
    const validAdmins = filters.admins.filter((a: any) => a && a.id);
    const map = new Map();
    validAdmins.forEach((item: any) => { if (!map.has(item.id)) map.set(item.id, item); });
    return Array.from(map.values());
  }, [filters.admins]);

  const uniqueModuls = useMemo(() => {
    if (!Array.isArray(filters.moduls)) return [];
    return Array.from(new Set(filters.moduls));
  }, [filters.moduls]);

  // 🔥 REVISI: Tambahkan action baru sebagai fallback jika API belum mengembalikannya
  const uniqueActions = useMemo(() => {
    let actionsFromApi = Array.isArray(filters.actions) ? Array.from(new Set(filters.actions)) : [];
    
    // Daftar action baru dari revisi backend
    const newActions = [
      { value: 'layanan.restore', label: 'Pulihkan Layanan' },
      { value: 'survei.responden.restore', label: 'Pulihkan Responden Survei' }
    ];

    // Gabungkan dengan action dari API, pastikan tidak duplikat
    const combined = [...actionsFromApi];
    newActions.forEach(newAct => {
      // Cek apakah action sudah ada (string atau object)
      const isExist = combined.some((act: any) => {
        const val = typeof act === 'string' ? act : act.value || act.action;
        return val === newAct.value;
      });
      if (!isExist) {
        combined.push(newAct);
      }
    });

    return combined;
  }, [filters.actions]);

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

  const displayedData = useMemo(() => {
    if (user?.role === 'admin') {
      return data.filter((log: any) => {
        const destructiveVerbs = ['delete', 'force_delete', 'restore'];
        const verb = log.verb || (log.action ? log.action.split('.').pop() : '');
        
        if (log.admin_role === 'superadmin' && destructiveVerbs.includes(verb)) {
          return false;
        }
        return true;
      });
    }
    return data;
  }, [data, user?.role]);

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar'
    }).replace(/\./g, '.').replace(',', ',');
  };

  const getActionBadge = (verb: string, label: string) => {
    const v = verb?.toLowerCase() || 'other';
    let Icon = Zap;
    let colorClass = 'bg-[#f3f4f6] text-[#4b5563]';

    if (v === 'login') { Icon = LogIn; colorClass = 'bg-[#d1fae5] text-[#065f46]'; } 
    else if (v === 'logout') { Icon = LogOut; colorClass = 'bg-red-50 text-red-700'; } 
    else if (v === 'create' || v === 'clone') { Icon = Plus; colorClass = 'bg-blue-50 text-blue-700'; } 
    else if (v === 'update' || v === 'status' || v === 'toggle' || v === 'aktifkan' || v === 'nonaktifkan') { Icon = Edit; colorClass = 'bg-amber-50 text-amber-700'; } 
    else if (v === 'delete' || v === 'force_delete') { Icon = Trash2; colorClass = 'bg-red-50 text-red-700'; } 
    else if (v === 'failed') { Icon = XCircle; colorClass = 'bg-red-50 text-red-700'; } 
    else if (v === 'restore' || v === 'reopen') { Icon = RotateCcw; colorClass = 'bg-emerald-50 text-emerald-700'; } 
    else if (v === 'export') { Icon = FileText; colorClass = 'bg-purple-50 text-purple-700'; } 
    else if (v === 'baca' || v === 'forward' || v === 'balas') { Icon = AlertCircle; colorClass = 'bg-indigo-50 text-indigo-700'; }

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${colorClass}`}>
        <Icon size={14} /> {label}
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
          {uniqueAdmins.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        
        <select value={selectedModul} onChange={e => setSelectedModul(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">Semua Modul</option>
          {uniqueModuls.map((m: any) => <option key={m} value={m}>{m}</option>)}
        </select>
        
        <select value={selectedAction} onChange={e => setSelectedAction(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">Semua Aksi</option>
          {uniqueActions.map((a: any, index: number) => {
            // Handle apakah dari API berupa string atau object { value, label }
            const val = typeof a === 'string' ? a : a.value || a.action;
            const label = typeof a === 'string' ? a : a.label || a.value || a.action;
            return <option key={index} value={val}>{label}</option>;
          })}
        </select>
        
        <input type="date" value={dari} onChange={e => setDari(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-500" />
        <input type="date" value={sampai} onChange={e => setSampai(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-500" />
        <button onClick={handleReset} type="button" className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Reset</button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold">Waktu</th>
                <th className="p-4 font-semibold">Admin</th>
                <th className="p-4 font-semibold">Modul</th>
                <th className="p-4 font-semibold">Aksi</th>
                <th className="p-4 font-semibold">Deskripsi</th>
                <th className="p-4 font-semibold text-center w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Memuat data...</td></tr>
              ) : displayedData.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Tidak ada data.</td></tr>
              ) : displayedData.map((item, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="p-4 text-gray-500 whitespace-nowrap">{formatDate(item.created_at)}</td>
                  <td className="p-4">
                    <p className="font-semibold text-gray-900 text-sm">{item.admin_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 capitalize">{item.admin_role}</p>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {item.modul || '-'}
                    </span>
                  </td>
                  <td className="p-4">{getActionBadge(item.verb, item.action_label)}</td>
                  <td className="p-4 text-gray-700 text-sm">{item.description}</td>
                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-2">
                      
                      {isSuperadmin && type === 'aktif' && (
                        <button onClick={() => setDeleteModal({ isOpen: true, id: item.id })} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="Hapus ke Arsip"><Trash2 size={18} /></button>
                      )}
                      
                      {isSuperadmin && type === 'arsip' && (
                        <button onClick={() => handleRestore(item.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="Pulihkan Log"><RotateCcw size={18} /></button>
                      )}
                      
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <DeleteLogModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, id: '' })} logId={deleteModal.id} onSuccess={fetchData} />
    </div>
  );
}