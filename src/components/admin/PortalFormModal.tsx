'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, Image as ImageIcon } from 'lucide-react';

interface PortalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; 
  onSubmit: (formData: FormData) => Promise<void>;
}

export default function PortalFormModal({ isOpen, onClose, initialData, onSubmit }: PortalFormModalProps) {
  const [formData, setFormData] = useState({
    nama: '',
    deskripsi_singkat: '',
    url: '',
    urutan: 1,
    status: '1'
  });
  const [logo, setLogo] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nama: initialData.nama || '',
        deskripsi_singkat: initialData.deskripsi_singkat || '',
        url: initialData.url || '',
        urutan: initialData.urutan || 1,
        status: initialData.status ? '1' : '0'
      });
      setLogo(null);
    } else {
      setFormData({ nama: '', deskripsi_singkat: '', url: '', urutan: 1, status: '1' });
      setLogo(null);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setLogo(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const data = new FormData();
    data.append('nama', formData.nama);
    data.append('deskripsi_singkat', formData.deskripsi_singkat);
    data.append('url', formData.url);
    data.append('urutan', formData.urutan.toString());
    data.append('status', formData.status);
    
    if (logo) data.append('logo', logo);

    try {
      await onSubmit(data);
      onClose();
    } catch (error) {
      // Error ditangani parent
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      {/* max-w-4xl membuat modal lebih lebar */}
      <div className="bg-white rounded-xl w-full max-w-4xl shadow-xl relative max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Aplikasi' : 'Tambah Aplikasi'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* Logo Section */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Logo Aplikasi</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center flex-col text-gray-400">
                <ImageIcon size={24} />
                <span className="text-[10px] mt-1">Belum ada</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <label htmlFor="logo-upload" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition">
                    Choose File
                  </label>
                  <span className="text-sm text-gray-500">{logo ? logo.name : 'No file chosen'}</span>
                  <input id="logo-upload" type="file" accept=".png, .jpg, .jpeg, .svg" className="hidden" onChange={handleFileChange} />
                </div>
                <p className="text-xs text-gray-500 mt-2">PNG, JPG, atau SVG. Maks 500 KB. Rasio 1:1 disarankan. Kalau kosong, akan tampil huruf pertama nama aplikasi.</p>
              </div>
            </div>
          </div>

          {/* Nama Aplikasi */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Nama Aplikasi</label>
            <input type="text" name="nama" value={formData.nama} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" placeholder="Contoh: SIMPEG" />
          </div>

          {/* Deskripsi & URL (Grid 2 Kolom) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Deskripsi Singkat</label>
              <textarea name="deskripsi_singkat" rows={3} value={formData.deskripsi_singkat} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" placeholder="Contoh: Sistem Informasi Manajemen Kepegawaian"></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">URL</label>
              <input type="url" name="url" value={formData.url} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" placeholder="https://simpeg.bulelengkab.go.id" />
            </div>
          </div>

          {/* Urutan & Status (Grid 2 Kolom) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Urutan Tampil</label>
              <input type="number" name="urutan" value={formData.urutan} onChange={handleChange} required min="1" max="999" className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">Status</label>
              <div className="flex items-center gap-2 h-[42px]">
                <input 
                  type="checkbox" 
                  id="status-aktif"
                  checked={formData.status === '1'} 
                  onChange={(e) => setFormData({ ...formData, status: e.target.checked ? '1' : '0' })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" 
                />
                <label htmlFor="status-aktif" className="text-sm text-gray-700 cursor-pointer">Aktif (tampil ke publik)</label>
              </div>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition">
              Batal
            </button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 transition">
              {isLoading && <Loader2 size={16} className="animate-spin" />} Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}