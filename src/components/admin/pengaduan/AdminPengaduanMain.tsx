'use client';

import { useState } from 'react';
import { List, BarChart2, Tags } from 'lucide-react';
import DaftarPengaduanTab from './DaftarPengaduanTab';
import StatistikTab from './StatistikTab';
import KategoriTab from './KategoriTab';

export default function AdminPengaduanMain() {
  const [activeTab, setActiveTab] = useState<'daftar' | 'statistik' | 'kategori'>('daftar');

  return (
    // PAKSA MENTOK KE ATAS: Pakai negative margin yang besar (-mt-12 atau -mt-16)
    // Sesuaikan angkanya kalau masih kurang mentok atau malah nabrak navbar
    <div className="-mt-12 px-6 pb-6 max-w-7xl mx-auto relative">
      
      {/* 
        BUNGKUS JUDUL & TAB JADI SATU
        Margin-bottom (mb-6) pakai jarak yang pas, gak usah pakai div kosong.
      */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-1">
          <h1 className="text-2xl font-bold text-gray-900">Pengaduan</h1>
          {/* Kalau ada tombol di kanan, taruh sini biar sejajar judul */}
        </div>
        
        {/* Jarak tab persis kayak di halaman Kelola Survei */}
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
      </div>

      {/* Konten Tab */}
      <div>
        {activeTab === 'daftar' && <DaftarPengaduanTab />}
        {activeTab === 'statistik' && <StatistikTab />}
        {activeTab === 'kategori' && <KategoriTab />}
      </div>
    </div>
  );
}