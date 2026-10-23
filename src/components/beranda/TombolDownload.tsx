'use client';

import { Download } from 'lucide-react';
import { unduhDokumen } from '@/lib/api/layananPublik';
import toast from 'react-hot-toast';

export default function TombolDownload({ dokumenId, namaFile }: { dokumenId: string, namaFile: string }) {
  const handleDownload = async () => {
    try {
      const toastId = toast.loading('Menyiapkan unduhan...');
      const res = await unduhDokumen(dokumenId);
      window.open(res.url, '_blank');
      toast.success(`Berhasil mengunduh ${namaFile}`, { id: toastId });
    } catch (error) {
      toast.error('Gagal mengunduh dokumen');
    }
  };

  return (
    <button 
      onClick={handleDownload}
      className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition"
      title="Unduh"
    >
      <Download size={16} />
    </button>
  );
}