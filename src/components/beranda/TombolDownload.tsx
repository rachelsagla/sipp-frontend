// src/components/beranda/TombolDownload.tsx
'use client';

import { Download, FileText } from 'lucide-react';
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
      if (error?.response?.status === 429) {
        toast.error('Server sibuk. Harap tunggu 1 menit sebelum mengunduh lagi.', { id: toastId, duration: 4000 });
      } else {
        toast.error('Gagal mengunduh dokumen. Periksa koneksi Anda.', { id: toastId });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleDownload}
        disabled={isLoading}
        className={`download-button ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
        title={`Unduh ${namaFile}`}
      >
        <div className="docs">
          {isLoading ? (
            <>
              <span>Mengunduh...</span>
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            </>
          ) : (
            <>
              <span>Unduh Dokumen</span>
              <Download size={18} strokeWidth={2.5} />
            </>
          )}
        </div>
        
        {/* Animasi background hijau/biru saat di-hover */}
        <div className="download">
          <FileText size={22} />
        </div>
      </button>

      {/* CSS Khusus untuk Tombol Animasi */}
      <style jsx>{`
        .download-button {
          position: relative;
          border-width: 0;
          color: white;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          border-radius: 8px;
          z-index: 1;
          text-decoration: none;
          display: inline-block;
          background: transparent;
        }

        .download-button .docs {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          min-height: 42px;
          padding: 0 20px;
          border-radius: 8px;
          z-index: 1;
          background-color: #1e293b; /* Slate-800: Warna gelap elegan */
          border: solid 1px rgba(255, 255, 255, 0.1);
          transition: all 0.5s cubic-bezier(0.77, 0, 0.175, 1);
        }

        .download-button:hover .docs {
          /* Teks dan background di atas akan "tertutup" animasi, tapi kita biarkan agar bayangan tetap ada */
        }

        .download-button:hover {
          box-shadow:
            rgba(37, 99, 235, 0.15) 0px 54px 55px,
            rgba(0, 0, 0, 0.1) 0px -12px 30px,
            rgba(0, 0, 0, 0.1) 0px 4px 6px,
            rgba(37, 99, 235, 0.2) 0px 12px 13px,
            rgba(0, 0, 0, 0.09) 0px -3px 5px;
        }

        .download {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          max-width: 100%;
          margin: 0 auto;
          z-index: -1;
          border-radius: 8px;
          transform: translateY(0%);
          background-color: #2563eb; /* Blue-600: Biru modern & clean */
          border: solid 1px rgba(37, 99, 235, 0.2);
          transition: all 0.5s cubic-bezier(0.77, 0, 0.175, 1);
        }

        .download-button:hover .download {
          transform: translateY(100%);
        }

        .download svg polyline,
        .download svg line {
          animation: docs 1s infinite;
        }

        @keyframes docs {
          0% { transform: translateY(0%); }
          50% { transform: translateY(-15%); }
          100% { transform: translateY(0%); }
        }
      `}</style>
    </>
  );
}