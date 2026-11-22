// src/components/admin/pengaduan/ExportButton.tsx
'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import ExportPengaduanModal from './ExportPengaduanModal';

export default function ExportButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
      >
        <Download size={16} />
        Export Laporan
      </button>

      {/* Modal dirender di sini, di file terpisah. 
          Turbopack tidak akan kebingungan karena ini murni Client Component */}
      <ExportPengaduanModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}