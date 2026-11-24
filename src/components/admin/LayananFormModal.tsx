//C:\KULIYEAH\MAGANG BKPSDM\SIPP\sipp-frontend\src\components\admin\LayananFormModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import api from '@/lib/axios';

interface LayananFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; 
  kategoriList: any[];
  onSubmit: (data: any) => Promise<void>;
}

export default function LayananFormModal({ isOpen, onClose, initialData, kategoriList, onSubmit }: LayananFormModalProps) {
  const [formData, setFormData] = useState({
    kategori_layanan_id: '',
    judul: '',
    deskripsi: '',
    syarat: '',
    isi: '',
    estimasi_waktu: '',
    status: 'draft'
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const loadFormData = async () => {
      if (initialData?.id) {
        setIsLoading(true);
        try {
          const res = await api.get(`/admin/layanan/${initialData.id}`);
          const detail = res?.data?.data || res?.data || initialData;

          setFormData({
            kategori_layanan_id: detail.kategori_layanan_id || detail.kategori?.id || '',
            judul: detail.judul || '',
            deskripsi: detail.deskripsi || '',
            syarat: Array.isArray(detail.syarat) ? detail.syarat.join('\n') : (detail.syarat || ''),
            isi: detail.isi || detail.penjelasan || '',
            estimasi_waktu: detail.estimasi_waktu || '',
            status: detail.status || 'draft'
          });
        } catch (error) {
          console.error("Gagal load detail:", error);
          setFormData({
            kategori_layanan_id: initialData.kategori_layanan_id || initialData.kategori?.id || '',
            judul: initialData.judul || '',
            deskripsi: initialData.deskripsi || '',
            syarat: Array.isArray(initialData.syarat) ? initialData.syarat.join('\n') : '',
            isi: initialData.isi || '',
            estimasi_waktu: initialData.estimasi_waktu || '',
            status: initialData.status || 'draft'
          });
        } finally {
          setIsLoading(false);
        }
      } else {
        setFormData({
          kategori_layanan_id: kategoriList?.[0]?.id || '',
          judul: '',
          deskripsi: '',
          syarat: '',
          isi: '',
          estimasi_waktu: '',
          status: 'draft'
        });
      }
    };

    loadFormData();
  }, [initialData, isOpen, kategoriList]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
  const payload = {
     ...formData,
      syarat: formData.syarat.split('\n').filter(s => s.trim() !== '')
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      // Error ditangani parent
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header Modal (Rata Tengah) */}
        <div className="relative p-6 border-b border-gray-100 bg-gray-50 flex-shrink-0">
          <button onClick={onClose} className="absolute right-5 top-5 p-2 bg-white rounded-full text-gray-400 hover:text-red-500 transition shadow-sm">
            <X size={20} />
          </button>
          <div className="text-center">
            <h2 className="text-xl font-bold text-gray-900">
              {initialData ? 'Edit Konten Layanan' : 'Tambah Konten Layanan'}
            </h2>
            <p className="text-gray-500 text-sm mt-1">Lengkapi informasi layanan di bawah ini dengan benar</p>
          </div>
        </div>
        
        {/* Body Modal (Scroll di dalam) */}
        <div className="overflow-y-auto p-6 md:p-8 relative">
          
          {isLoading && !initialData && (
            <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center rounded-b-2xl">
              <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Kategori Layanan</label>
              <select 
                name="kategori_layanan_id" 
                value={formData.kategori_layanan_id} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all"
              >
                <option value="" disabled>— Pilih Kategori —</option>
                {kategoriList.map((k) => (
                  <option key={k.id} value={k.id}>{k.nama_kategori}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Judul Layanan</label>
              <input 
                type="text" 
                name="judul" 
                value={formData.judul} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
                placeholder="Contoh: Kenaikan Gaji Berkala" 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Deskripsi Singkat</label>
                <textarea 
                  name="deskripsi" 
                  rows={6} 
                  value={formData.deskripsi} 
                  onChange={handleChange} 
                  required 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-y" 
                  placeholder="Penjelasan singkat layanan (tampil di halaman depan)"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Syarat (satu per baris)</label>
                <textarea 
                  name="syarat" 
                  rows={6} 
                  value={formData.syarat} 
                  onChange={handleChange} 
                  required 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-y" 
                  placeholder="SK Pangkat terakhir&#10;SK Gaji terakhir&#10;Surat keterangan atasan"
                ></textarea>
              </div>
            </div>

            {/* 👇 KOLOM PENJELASAN SUDAH DIPERLUAS & DIBEBASKAN SCROLL-NYA 👇 */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Isi / Penjelasan Lengkap (opsional)</label>
              <textarea 
                name="isi" 
                rows={12} 
                value={formData.isi} 
                onChange={handleChange} 
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all min-h-[250px] resize-y leading-relaxed" 
                placeholder="Penjelasan detail layanan.&#10;&#10;Bisa multi-paragraf dengan enter.&#10;&#10;Contoh:&#10;Kenaikan Gaji Berkala diberikan kepada PNS yang telah mencapai masa kerja...&#10;&#10;Prosedur pengajuan:&#10;1. ...&#10;2. ..."
              ></textarea>
            </div>
            {/* 👆 -------------------------------------------------- 👆 */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Estimasi Waktu</label>
                <input 
                  type="text" 
                  name="estimasi_waktu" 
                  value={formData.estimasi_waktu} 
                  onChange={handleChange} 
                  required 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
                  placeholder="Contoh: 5 hari kerja" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Status Publikasi</label>
                <select 
                  name="status" 
                  value={formData.status} 
                  onChange={handleChange} 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all"
                >
                  <option value="draft">Draft (Disembunyikan)</option>
                  <option value="published">Published (Tampil di Publik)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-100">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-6 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-xl transition-all"
              >
                Batal
              </button>
              <button 
                type="submit" 
                disabled={isLoading} 
                className="px-6 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-2 shadow-lg shadow-blue-200 transition-all disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : null} 
                {isLoading ? 'Menyimpan...' : 'Simpan Data'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}