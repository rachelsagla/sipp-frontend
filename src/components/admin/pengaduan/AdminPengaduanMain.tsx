// src/components/admin/pengaduan/AdminPengaduanMain.tsx
'use client';

import { useState } from 'react';
import { List, BarChart2, Tags } from 'lucide-react';
import DaftarPengaduanTab from './DaftarPengaduanTab';
import StatistikTab from './StatistikTab';
import KategoriTab from './KategoriTab';
import ExportButton from './ExportButton'; // <-- Panggil komponen baru
import { useAuthStore } from '@/store/authStore';

export default function AdminPengaduanMain() {
  const [activeTab, setActiveTab] = useState<'daftar' | 'statistik' | 'kategori'>('daftar');
  const { user } = useAuthStore();
  
  const canExport = user?.role === 'admin' || user?.role === 'superadmin';

  return (
    <div className="-mt-12 px-6 pb-6 max-w-7xl mx-auto relative">
      
      <div className="mb-6">
        <div className="flex justify-between items-center mb-1">
          <h1 className="text-2xl font-bold text-gray-900">Pengaduan</h1>
          
          {/* TOMBOL EXPORT DIPANGGIL DARI FILE BARU */}
          {canExport && <ExportButton />}
        </div>
        
        <div className="flex items-center gap-6 border-b border-gray-200 mt-2">
          <button
            onClick={() => setActiveTab('daftar')}
            className={`flex items-center gap-2 pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'daftar' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <List size={18} /> Daftar Pengaduan
          </button>
          <button
            onClick={() => setActiveTab('statistik')}
            className={`flex items-center gap-2 pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'statistik' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <BarChart2 size={18} /> Statistik
          </button>
          <button
            onClick={() => setActiveTab('kategori')}
            className={`flex items-center gap-2 pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'kategori' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Tags size={18} /> Kategori
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'daftar' && <DaftarPengaduanTab />}
        {activeTab === 'statistik' && <StatistikTab />}
        {activeTab === 'kategori' && <KategoriTab />}
      </div>
    </div>
  );
}