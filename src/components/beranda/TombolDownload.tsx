'use client';

import { Download } from 'lucide-react';
import { unduhDokumen } from '@/lib/api/layananPublik';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function TombolDownload({ dokumenId, namaFile }: { dokumenId: string, namaFile: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    if (isLoading) return;
    
    const toastId = toast.loading('Menyiapkan unduhan...');
    setIsLoading(true);
    
    try {
      const response = await unduhDokumen(dokumenId);
      
      // SKENARIO 1: Jika backend langsung mengirim file (Blob)
      if (response.data instanceof Blob) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', namaFile || 'dokumen.pdf');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        toast.success(`Berhasil mengunduh ${namaFile}`, { id: toastId });
      } 
      // SKENARIO 2: Jika backend mengirim JSON berisi URL
      else if (response.data && (response.data.url || response.data.link || response.data.file_url)) {
        const fileUrl = response.data.url || response.data.link || response.data.file_url;
        window.open(fileUrl, '_blank');
        toast.success(`Berhasil mengunduh ${namaFile}`, { id: toastId });
      } 
      else {
        toast.error('Format file tidak dikenali.', { id: toastId });
      }
      
    } catch (error: any) {
      // KITA HAPUS console.error AGAR TIDAK MUNCUL LAYAR MERAH DI NEXT.JS
      
      if (error?.response?.status === 429) {
        // Pesan khusus jika backend memblokir (Rate Limit)
        toast.error('Server sibuk. Harap tunggu 1 menit sebelum mengunduh lagi.', { id: toastId, duration: 4000 });
      } else {
        toast.error('Gagal mengunduh dokumen. Periksa koneksi Anda.', { id: toastId });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handleDownload}
      disabled={isLoading}
      className={`bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition flex items-center justify-center ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      title="Unduh"
    >
      {isLoading ? (
        <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
      ) : (
        <Download size={16} />
      )}
    </button>
  );
}