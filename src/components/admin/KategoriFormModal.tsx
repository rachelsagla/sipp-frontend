// src/components/admin/KategoriFormModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { createKategori, updateKategori } from '@/lib/api/layanan';

export default function KategoriFormModal({ isOpen, onClose, onSuccess, initialData }: any) {
  const [formData, setFormData] = useState({ nama_kategori: '', urutan: 1 });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({ nama_kategori: initialData.nama_kategori, urutan: initialData.urutan });
    } else {
      setFormData({ nama_kategori: '', urutan: 1 });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (initialData) {
        await updateKategori(initialData.id, formData);
        toast.success('Kategori berhasil diperbarui');
      } else {
        await createKategori(formData);
        toast.success('Kategori berhasil ditambahkan');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal menyimpan kategori');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      {/* 👇 max-w-xl untuk melebarkan modal 👇 */}
      <div className="bg-white rounded-xl shadow-xl w-full max-w-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-bold text-gray-900">
            {initialData ? 'Edit Kategori' : 'Tambah Kategori'}
          </h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori <span className="text-danger-500">*</span></label>
            <input
              type="text" required value={formData.nama_kategori} 
              onChange={(e) => setFormData({ ...formData, nama_kategori: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
              placeholder="Contoh: Kenaikan Pangkat"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Urutan Tampil</label>
            <input
              type="number" min="1" max="999" value={formData.urutan} 
              onChange={(e) => setFormData({ ...formData, urutan: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={isLoading} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-700 rounded-lg hover:bg-primary-800 disabled:opacity-70">
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {isLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}