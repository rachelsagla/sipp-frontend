'use client';

import { useState } from 'react';
import { List, BarChart2, Tags } from 'lucide-react';
import DaftarPengaduanTab from './DaftarPengaduanTab';
import StatistikTab from './StatistikTab';
import KategoriTab from './KategoriTab';


export default function AdminPengaduanMain() {
  const [activeTab, setActiveTab] = useState<'daftar' | 'statistik' | 'kategori'>('daftar');

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Tabs (Sesuai Prototype Gambar 1) */}
      <div className="flex items-center gap-6 border-b border-gray-200">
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

      <div className="mt-4">
        {activeTab === 'daftar' && <DaftarPengaduanTab />}
        {activeTab === 'statistik' && <StatistikTab />}
        {activeTab === 'kategori' && <KategoriTab />}
      </div>
    </div>
  );
}