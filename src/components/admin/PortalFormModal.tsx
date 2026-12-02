// src/components/admin/PortalFormModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, Image as ImageIcon, UploadCloud, AlertTriangle } from 'lucide-react';
import { showToast } from '@/lib/toast'; // <-- Import showToast

interface PortalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; 
  onSubmit: (formData: FormData) => Promise<void>;
  portalList?: any[];
}

export default function PortalFormModal({ isOpen, onClose, initialData, onSubmit, portalList = [] }: PortalFormModalProps) {
  const [formData, setFormData] = useState({
    nama: '',
    deskripsi_singkat: '',
    url: '',
    urutan: '' as number | string,
    status: '1'
  });
  const [logo, setLogo] = useState<File | null>(null);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null); // State baru untuk preview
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
      // Jika edit dan ada logo lama, set preview ke URL logo lama
      setPreviewLogo(initialData.logo || null); 
      setLogo(null);
    } else {
      setFormData({ nama: '', deskripsi_singkat: '', url: '', urutan: '', status: '1' });
      setPreviewLogo(null); // Kosongkan preview jika tambah baru
      setLogo(null);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // Validasi ukuran (maks 500KB) dan tipe file
      if (file.size > 500 * 1024) {
        return showToast.warning({ message: 'Ukuran file maksimal 500 KB.' });
      }
      const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml'];
      if (!validTypes.includes(file.type)) {
        return showToast.warning({ message: 'Format file harus PNG, JPG, atau SVG.' });
      }

      setLogo(file);
      // Buat URL sementara dari file yang dipilih agar bisa ditampilkan di preview
      setPreviewLogo(URL.createObjectURL(file));
    }
  };

  // Cek urutan yang sudah dipakai aplikasi lain (selain yang sedang diedit)
  const isDuplicate = String(formData.urutan) !== '' && portalList.some(
    (p: any) => Number(p.urutan) === Number(formData.urutan) && p.id !== initialData?.id
  );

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
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden border border-gray-100">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 bg-white z-10 shrink-0">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">
              {initialData ? 'Edit Aplikasi' : 'Tambah Aplikasi Baru'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">Lengkapi detail informasi aplikasi di bawah ini.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800 bg-gray-50 hover:bg-gray-200 p-2.5 rounded-full transition-colors">
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>
        
        {/* Body Modal (Scrollable) */}
        <div className="overflow-y-auto">
          <form id="portal-form" onSubmit={handleSubmit} className="p-8 space-y-8">
            
            {/* Logo Section */}
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">Logo Aplikasi</label>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                
                {/* KOTAK PREVIEW LOGO */}
                <div className="w-28 h-28 bg-white border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center flex-col text-gray-400 shrink-0 shadow-sm overflow-hidden relative">
                  {previewLogo ? (
                    <img src={previewLogo} alt="Preview Logo" className="w-full h-full object-contain p-2" />
                  ) : (
                    <>
                      <ImageIcon size={32} className="mb-2 opacity-50" />
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Belum ada</span>
                    </>
                  )}
                </div>

                <div className="flex-1 w-full text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <label htmlFor="logo-upload" className="bg-white border-2 border-gray-200 hover:border-primary-500 hover:text-primary-600 text-gray-700 px-6 py-3 rounded-xl text-sm font-bold cursor-pointer transition-all flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center">
                      <UploadCloud size={18} /> Pilih File Logo
                    </label>
                    <span className="text-sm text-gray-500 font-medium truncate max-w-[200px]">{logo ? logo.name : (previewLogo ? 'Logo tersimpan' : 'Tidak ada file')}</span>
                    <input id="logo-upload" type="file" accept=".png, .jpg, .jpeg, .svg" className="hidden" onChange={handleFileChange} />
                  </div>
                  <p className="text-xs text-gray-500 mt-3 leading-relaxed">Format: PNG, JPG, atau SVG. Maksimal 500 KB. Rasio 1:1 disarankan. Jika dikosongkan, sistem akan menampilkan inisial nama aplikasi.</p>
                </div>
              </div>
            </div>

            {/* Input Fields */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Nama Aplikasi</label>
                <input type="text" name="nama" value={formData.nama} onChange={handleChange} required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-base font-semibold text-gray-900 focus:ring-0 focus:border-primary-500 outline-none transition-all placeholder-gray-400 placeholder:font-normal" placeholder="Contoh: SIMPEG" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">URL Akses</label>
                  <input type="url" name="url" value={formData.url} onChange={handleChange} required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-base font-semibold text-gray-900 focus:ring-0 focus:border-primary-500 outline-none transition-all placeholder-gray-400 placeholder:font-normal" placeholder="https://simpeg.bulelengkab.go.id" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Urutan Tampil</label>
                  <input type="number" name="urutan" value={formData.urutan} onChange={handleChange} required min="1" max="999" className={`w-full border-2 rounded-xl px-4 py-3.5 text-base font-semibold text-gray-900 focus:ring-0 outline-none transition-all ${isDuplicate ? 'border-danger-500 focus:border-danger-500' : 'border-gray-200 focus:border-primary-500'}`} />
                  {isDuplicate && (
                    <p className="text-xs text-danger-500 mt-1.5 flex items-center gap-1">
                      <AlertTriangle size={12} /> Urutan {formData.urutan} sudah dipakai aplikasi lain. Silakan ganti.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Deskripsi Singkat</label>
                <textarea name="deskripsi_singkat" rows={3} value={formData.deskripsi_singkat} onChange={handleChange} required className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-base font-semibold text-gray-900 focus:ring-0 focus:border-primary-500 outline-none transition-all placeholder-gray-400 placeholder:font-normal resize-none" placeholder="Jelaskan secara singkat fungsi aplikasi ini..."></textarea>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Status Publikasi</label>
                <div className="flex items-center gap-3 bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-3.5 w-full sm:w-max">
                  <input 
                    type="checkbox" 
                    id="status-aktif"
                    checked={formData.status === '1'} 
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked ? '1' : '0' })}
                    className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500 cursor-pointer" 
                  />
                  <label htmlFor="status-aktif" className="text-base font-bold text-gray-700 cursor-pointer select-none">Tampilkan ke Publik (Aktif)</label>
                </div>
              </div>
            </div>

          </form>
        </div>

        {/* Footer Modal */}
        <div className="px-8 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
          <button type="button" onClick={onClose} className="px-6 py-3 text-base font-bold text-gray-600 bg-white border-2 border-gray-200 hover:bg-gray-100 hover:text-gray-800 rounded-xl transition-all">
            Batal
          </button>
          <button type="submit" form="portal-form" disabled={isLoading || isDuplicate} className="px-8 py-3 text-base font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-primary-200 active:scale-[0.98] disabled:opacity-70 disabled:shadow-none">
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : null} 
            {isLoading ? 'Menyimpan...' : 'Simpan Data'}
          </button>
        </div>
      </div>
    </div>
  );
}