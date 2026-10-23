'use client';

import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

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
    if (initialData) {
      setFormData({
        kategori_layanan_id: initialData.kategori_layanan_id || '',
        judul: initialData.judul || '',
        deskripsi: initialData.deskripsi || '',
        syarat: Array.isArray(initialData.syarat) ? initialData.syarat.join('\n') : '',
        isi: initialData.isi || '',
        estimasi_waktu: initialData.estimasi_waktu || '',
        status: initialData.status || 'draft'
      });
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
  }, [initialData, isOpen, kategoriList]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Konversi syarat kembali ke array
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-4xl shadow-xl relative max-h-[90vh] overflow-y-auto">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Konten Layanan' : 'Tambah Konten Layanan'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Kategori (Full Width) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori Layanan</label>
            <select 
              name="kategori_layanan_id" 
              value={formData.kategori_layanan_id} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500"
            >
              {kategoriList.map((k) => (
                <option key={k.id} value={k.id}>{k.nama_kategori}</option>
              ))}
            </select>
          </div>

          {/* Judul (Full Width) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Judul Layanan</label>
            <input 
              type="text" 
              name="judul" 
              value={formData.judul} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" 
              placeholder="Contoh: Kenaikan Gaji Berkala" 
            />
          </div>

          {/* Deskripsi & Syarat (2 Kolom) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
              <textarea 
                name="deskripsi" 
                rows={4} 
                value={formData.deskripsi} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" 
                placeholder="Penjelasan singkat layanan"
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Syarat (satu per baris)</label>
              <textarea 
                name="syarat" 
                rows={4} 
                value={formData.syarat} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" 
                placeholder="SK Pangkat terakhir&#10;SK Gaji terakhir"
              ></textarea>
            </div>
          </div>

          {/* Isi / Penjelasan Lengkap (Full Width) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Isi / Penjelasan Lengkap (opsional)</label>
            <textarea 
              name="isi" 
              rows={6} 
              value={formData.isi} 
              onChange={handleChange} 
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" 
              placeholder="Penjelasan detail layanan.&#10;&#10;Bisa multi-paragraf dengan enter.&#10;&#10;Contoh:&#10;Kenaikan Gaji Berkala diberikan kepada PNS yang telah mencapai masa kerja...&#10;&#10;Prosedur pengajuan:&#10;1. ...&#10;2. ..."
            ></textarea>
          </div>

          {/* Estimasi Waktu & Status (2 Kolom) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Estimasi Waktu</label>
              <input 
                type="text" 
                name="estimasi_waktu" 
                value={formData.estimasi_waktu} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" 
                placeholder="5 hari kerja" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select 
                name="status" 
                value={formData.status} 
                onChange={handleChange} 
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published (Tampil di Publik)</option>
              </select>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg">
              Batal
            </button>
            <button type="submit" disabled={isLoading} className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2">
              {isLoading && <Loader2 size={16} className="animate-spin" />} Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}