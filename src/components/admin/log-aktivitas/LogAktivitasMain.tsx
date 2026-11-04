'use client';

import { useState, useEffect } from 'react';
import { Activity, Users, Archive, ShieldAlert, AlertCircle } from 'lucide-react';
import LogTable from './LogTable';
import MetaLogTable from './MetaLogTable';

export default function LogAktivitasMain() {
  const [activeTab, setActiveTab] = useState<'aktif' | 'arsip' | 'meta'>('aktif');
  const [isSuperadmin, setIsSuperadmin] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem('sipp_user');
    if (u) {
      const parsedUser = JSON.parse(u);
      if (parsedUser.role === 'superadmin') setIsSuperadmin(true);
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header & Subtitle */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Log Aktivitas Admin</h1>
        <p className="text-sm text-gray-500 mt-1">Jejak audit lengkap — Super Admin dapat hapus & restore</p>
      </div>

      {/* Banner Kuning (Hanya untuk Admin) */}
      {!isSuperadmin && (
        <div className="bg-[#fff9e6] border border-[#ffe58f] rounded-lg p-4 flex items-start sm:items-center gap-3">
          <AlertCircle className="text-[#faad14] shrink-0" size={20} />
          <p className="text-sm text-gray-800">
            Anda login sebagai <strong>Admin</strong>. Anda dapat melihat & export log, tapi tidak dapat menghapusnya. Hanya <strong>Super Admin</strong> yang memiliki akses hapus.
          </p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Activity size={24}/></div>
          <div><p className="text-xs text-gray-500">Log Aktif</p><p className="text-xl font-bold">13</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg"><Activity size={24}/></div>
          <div><p className="text-xs text-gray-500">Hari Ini</p><p className="text-xl font-bold">0</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><Users size={24}/></div>
          <div><p className="text-xs text-gray-500">Admin Terlibat</p><p className="text-xl font-bold">3</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-gray-50 text-gray-600 rounded-lg"><Archive size={24}/></div>
          <div><p className="text-xs text-gray-500">Arsip Terhapus</p><p className="text-xl font-bold">0</p></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-2">
        <button onClick={() => setActiveTab('aktif')} className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'aktif' ? 'border-[#0088cc] text-[#0088cc]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
          <Activity size={16}/> Log Aktif
        </button>
        {isSuperadmin && (
          <button onClick={() => setActiveTab('arsip')} className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'arsip' ? 'border-[#0088cc] text-[#0088cc]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Archive size={16}/> Arsip Terhapus
          </button>
        )}
        {isSuperadmin && (
          <button onClick={() => setActiveTab('meta')} className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'meta' ? 'border-[#0088cc] text-[#0088cc]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <ShieldAlert size={16}/> Meta-Log
          </button>
        )}
      </div>

      <div className="mt-4">
        {activeTab === 'aktif' && <LogTable type="aktif" isSuperadmin={isSuperadmin} />}
        {activeTab === 'arsip' && isSuperadmin && <LogTable type="arsip" isSuperadmin={isSuperadmin} />}
        {activeTab === 'meta' && isSuperadmin && <MetaLogTable />}
      </div>
    </div>
  );
}