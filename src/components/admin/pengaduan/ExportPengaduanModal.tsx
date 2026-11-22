'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { X, FileSpreadsheet, FileIcon, Loader2, Calendar, FileText, CalendarRange } from 'lucide-react';
import {
  getPreviewExportPengaduan,
  exportPengaduanExcel,
  exportPengaduanPdf,
  getFilenameFromHeaders,
  ExportFilterParams,
} from '@/lib/api/pengaduan';

const BULAN_LABEL = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const formatStatus = (status: string) => {
  const map: Record<string, string> = {
    'baru': 'Baru',
    'baru_diteruskan': 'Diteruskan ke Operator',
    'diproses': 'Sedang Diproses',
    'menunggu_konfirmasi': 'Menunggu Konfirmasi Pengadu',
    'selesai': 'Selesai',
  };
  if (status === 'selesai_puas') return 'Selesai (Puas)';
  if (status === 'selesai_tidak_puas') return 'Selesai (Tidak Puas)';
  return map[status] || status.replace(/_/g, ' ');
};

export default function ExportPengaduanModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  // STATE FILTER
  const [filterMode, setFilterMode] = useState<'bulan' | 'tanggal'>('bulan');
  
  const [tahun, setTahun] = useState(new Date().getFullYear().toString());
  const [bulan, setBulan] = useState('');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');
  const [bidangId, setBidangId] = useState('');

  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [isDownloadingExcel, setIsDownloadingExcel] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Reset form saat modal dibuka
  useEffect(() => {
    if (isOpen) {
      setFilterMode('bulan');
      setTahun(new Date().getFullYear().toString());
      setBulan('');
      setDari('');
      setSampai('');
      setBidangId('');
      setPreviewData(null);
    }
  }, [isOpen]);

  
  if (!isOpen) return null;

  // LOGIKA MENGAMBIL PARAMETER 
  const getParams = (): ExportFilterParams => {
    if (filterMode === 'bulan') {
      return {
        tahun,
        bulan: bulan || undefined, // Jika "Semua Bulan", kirim undefined
        bidang_id: bidangId || undefined,
      };
    }
    
    // Mode Tanggal 
    return {
      dari: dari || undefined,
      sampai: sampai || undefined,
      bidang_id: bidangId || undefined,
    };
  };

  const handlePreview = async () => {
    // Validasi sederhana: Jika mode tanggal, pastikan keduanya terisi
    if (filterMode === 'tanggal' && (!dari || !sampai)) {
      return toast.error('Harap isi kedua tanggal (Dari & Sampai).');
    }

    setIsPreviewing(true);
    setPreviewData(null);
    try {
      const data = await getPreviewExportPengaduan(getParams());
      setPreviewData(data);
      if (!data.bisa_export) {
        toast.error('Belum ada data untuk filter yang dipilih');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gagal memuat preview');
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleDownload = async (type: 'excel' | 'pdf') => {
    if (type === 'excel') setIsDownloadingExcel(true);
    else setIsDownloadingPdf(true);

    const tid = toast.loading(`Menyiapkan file ${type.toUpperCase()}...`);

    try {
      const res = type === 'excel'
        ? await exportPengaduanExcel(getParams())
        : await exportPengaduanPdf(getParams());

      const fallbackName = `LAPORAN_PENGADUAN_SIPP_BKPSDM.${type === 'excel' ? 'xlsx' : 'pdf'}`;
      const filename = getFilenameFromHeaders(res.headers, fallbackName);

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Berhasil diunduh', { id: tid });
    } catch (err: any) {
      if (err?.response?.status === 422) {
        toast.error('Belum ada data untuk filter yang dipilih', { id: tid });
      } else if (err?.response?.status === 403) {
        toast.error('Akses ditolak. Hanya admin yang dapat melakukan ini.', { id: tid });
      } else {
        toast.error('Gagal mengunduh file. Coba lagi.', { id: tid });
      }
    } finally {
      if (type === 'excel') setIsDownloadingExcel(false);
      else setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl p-6 relative flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="text-blue-600" size={24} />
            Export Laporan Pengaduan
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto flex-1 pr-2">
          
          {/* Kolom Kiri: Form Filter */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-700">Filter Laporan</h4>
            
            {/* TOGGLE MODE FILTER */}
            <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => setFilterMode('bulan')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all ${
                  filterMode === 'bulan' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Calendar size={16} /> Bulan / Tahun
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('tanggal')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all ${
                  filterMode === 'tanggal' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <CalendarRange size={16} /> Rentang Tanggal
              </button>
            </div>

            {/* KONDISIONAL: Tampilkan form sesuai mode */}
            {filterMode === 'bulan' ? (
              <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tahun</label>
                  <select 
                    value={tahun} 
                    onChange={(e) => setTahun(e.target.value)} 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                      <option key={y} value={y.toString()}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Bulan</label>
                  <select 
                    value={bulan} 
                    onChange={(e) => setBulan(e.target.value)} 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">Semua Bulan (Setahun)</option>
                    {BULAN_LABEL.map((b, i) => (
                      <option key={i} value={(i + 1).toString().padStart(2, '0')}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Dari Tanggal</label>
                  <input 
                    type="date" 
                    value={dari} 
                    onChange={(e) => setDari(e.target.value)} 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Sampai Tanggal</label>
                  <input 
                    type="date" 
                    value={sampai} 
                    onChange={(e) => setSampai(e.target.value)} 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600" 
                  />
                </div>
              </div>
            )}

            <button 
              onClick={handlePreview} 
              disabled={isPreviewing} 
              className="w-full mt-4 bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isPreviewing ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
              {isPreviewing ? 'Memuat Preview...' : 'Tampilkan Preview'}
            </button>
          </div>

          {/* Kolom Kanan: Preview Area */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <h4 className="font-semibold text-gray-700 mb-3">Hasil Preview</h4>
            {!previewData ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                <Calendar size={48} className="mb-3 opacity-50" />
                <p className="text-sm text-center">Pilih filter dan klik<br />"Tampilkan Preview"</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white p-3 rounded-lg border border-gray-200">
                  <p className="text-sm font-bold text-gray-800 mb-1">{previewData.judul}</p>
                  <p className="text-xs text-gray-500">{previewData.subjudul}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-lg border border-gray-200 text-center">
                    <p className="text-xs text-gray-500 mb-1">Total</p>
                    <p className="text-2xl font-bold text-blue-600">{previewData.total}</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1 text-center">Status</p>
                    <div className="flex flex-wrap justify-center gap-1">
                      {Object.entries(previewData.per_status || {}).map(([key, val]: any) => (
                        <span key={key} className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600 capitalize">
                          {formatStatus(key)}: {val}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {previewData.per_bidang?.length > 0 && (
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Per Bidang</p>
                    <ul className="space-y-1">
                      {previewData.per_bidang.map((b: any, i: number) => (
                        <li key={i} className="flex justify-between text-xs text-gray-600">
                          <span>{b.nama_bidang}</span>
                          <span className="font-semibold">{b.total}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleDownload('excel')} 
                      disabled={!previewData.bisa_export || isDownloadingExcel || isDownloadingPdf} 
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {isDownloadingExcel ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />} Excel
                    </button>
                    <button 
                      onClick={() => handleDownload('pdf')} 
                      disabled={!previewData.bisa_export || isDownloadingExcel || isDownloadingPdf} 
                      className="flex-1 flex items-center justify-center gap-2 bg-rose-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-rose-700 disabled:opacity-50"
                    >
                      {isDownloadingPdf ? <Loader2 size={16} className="animate-spin" /> : <FileIcon size={16} />} PDF
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}