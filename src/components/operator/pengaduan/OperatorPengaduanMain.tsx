// src\components\operator\pengaduan\OperatorPengaduanMain.tsx
'use client';

import { List } from 'lucide-react';
import DaftarPengaduanOperatorTab from './DaftarPengaduanOperatorTab';

export default function OperatorPengaduanMain() {
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header Tab: Hanya menyisakan "Daftar Pengaduan" */}
      <div className="flex items-center border-b border-gray-200 bg-white px-6 pt-4 rounded-t-xl mb-6">
        <div className="flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 border-primary-700 text-primary-700">
          <List size={18} /> Daftar Pengaduan
        </div>
      </div>

      {/* Konten Tabel Pengaduan */}
      <DaftarPengaduanOperatorTab />
    </div>
  );
}