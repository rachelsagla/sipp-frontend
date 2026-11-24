// src/components/admin/log-aktivitas/LogAktivitasMain.tsx
'use client';

import { useState, useEffect } from 'react';
import { Activity, Users, Archive, ShieldAlert } from 'lucide-react';
import LogTable from './LogTable';
import MetaLogTable from './MetaLogTable';
import { getLogAktivitas, getArsipLog } from '@/lib/api/log-aktivitas';
import { useAuthStore } from '@/store/authStore';

export default function LogAktivitasMain() {
  const [activeTab, setActiveTab] = useState<'aktif' | 'arsip' | 'meta'>('aktif');
  const { user } = useAuthStore();
  
  const isSuperadmin = user?.role === 'superadmin';

  const [stats, setStats] = useState({
    logAktif: 0,
    hariIni: 0,
    adminTerlibat: 0,
    arsipTerhapus: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const resAktif = await getLogAktivitas({ per_page: 1 });

        let resArsip: any = null;
        if (isSuperadmin) {
          resArsip = await getArsipLog({ per_page: 1 }).catch(() => null);
        }

        const resRecent = await getLogAktivitas({ per_page: 100 });
        const recentLogs = resRecent?.data || [];

        const today = new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Makassar' });
        const logsToday = recentLogs.filter((log: any) => {
          if (!log.created_at) return false;
          const logDate = new Date(log.created_at).toLocaleDateString('id-ID', { timeZone: 'Asia/Makassar' });
          return logDate === today;
        });

        const uniqueAdmins = new Set(recentLogs.map((log: any) => log.admin_id || log.admin_name).filter(Boolean));

        setStats({
          logAktif: resAktif?.meta?.total || recentLogs.length || 0,
          hariIni: logsToday.length,
          adminTerlibat: uniqueAdmins.size,
          arsipTerhapus: resArsip?.meta?.total || 0,
        });
      } catch (error) {
        console.error("Gagal memuat statistik", error);
      }
    };

    fetchStats();
  }, [isSuperadmin]);

  return (
      <div className="-mt-8 px-6 pb-6 max-w-7xl mx-auto space-y-5 relative">
        <div className="mb-5"></div>
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Log Aktivitas {isSuperadmin ? 'Superadmin' : 'Admin'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">Jejak audit lengkap aktivitas admin di sistem SIPP BKPSDM.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-primary-50 text-primary-600 rounded-lg"><Activity size={24}/></div>
          <div><p className="text-xs text-gray-500">Log Aktif</p><p className="text-xl font-bold">{stats.logAktif}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-success-50 text-success-600 rounded-lg"><Activity size={24}/></div>
          <div><p className="text-xs text-gray-500">Hari Ini</p><p className="text-xl font-bold">{stats.hariIni}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-primary-100 text-primary-700 rounded-lg"><Users size={24}/></div>
          <div><p className="text-xs text-gray-500">Admin Terlibat</p><p className="text-xl font-bold">{stats.adminTerlibat}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-gray-50 text-gray-600 rounded-lg"><Archive size={24}/></div>
          <div><p className="text-xs text-gray-500">Arsip Terhapus</p><p className="text-xl font-bold">{stats.arsipTerhapus}</p></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-2">
        <button onClick={() => setActiveTab('aktif')} className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'aktif' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
          <Activity size={16}/> Log Aktif
        </button>
        {isSuperadmin && (
          <button onClick={() => setActiveTab('arsip')} className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'arsip' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Archive size={16}/> Arsip Terhapus
          </button>
        )}
        {isSuperadmin && (
          <button onClick={() => setActiveTab('meta')} className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'meta' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <ShieldAlert size={16}/> Meta-Log
          </button>
        )}
      </div>

      <div>
        {activeTab === 'aktif' && <LogTable type="aktif" isSuperadmin={isSuperadmin} />}
        {activeTab === 'arsip' && isSuperadmin && <LogTable type="arsip" isSuperadmin={isSuperadmin} />}
        {activeTab === 'meta' && isSuperadmin && <MetaLogTable />}
      </div>
    </div>
  );
}