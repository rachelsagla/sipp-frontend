'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, UploadCloud } from 'lucide-react';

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
    
    if (logo) {
      data.append('logo', logo);
    }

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
      <div className="bg-white rounded-xl w-full max-w-lg shadow-xl relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Aplikasi Portal' : 'Tambah Aplikasi Portal'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Aplikasi</label>
            <input type="text" name="nama" value={formData.nama} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" placeholder="Contoh: SIMPEG" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Singkat</label>
            <input type="text" name="deskripsi_singkat" value={formData.deskripsi_singkat} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" placeholder="Sistem Informasi Manajemen Kepegawaian" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL Aplikasi</label>
            <input type="url" name="url" value={formData.url} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" placeholder="https://simpeg.bulelengkab.go.id" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Urutan Tampil</label>
              <input type="number" name="urutan" value={formData.urutan} onChange={handleChange} required min="1" max="999" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500">
                <option value="1">Aktif</option>
                <option value="0">Nonaktif</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Logo (Opsional)</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg relative hover:bg-gray-50 transition">
              <div className="space-y-1 text-center">
                <UploadCloud className="mx-auto h-10 w-10 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                    <span>Pilih file logo</span>
                    <input id="file-upload" name="logo" type="file" accept=".png, .jpg, .jpeg, .svg" className="sr-only" onChange={handleFileChange} />
                  </label>
                  <p className="pl-1">atau drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, SVG maksimal 500 KB</p>
                {logo && <p className="text-sm font-semibold text-green-600 mt-2">File: {logo.name}</p>}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-gray-100">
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