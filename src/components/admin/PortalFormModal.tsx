'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, Image as ImageIcon, UploadCloud } from 'lucide-react';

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
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
      <div className="bg-white rounded-[2rem] w-full max-w-4xl shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden border border-slate-100">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 bg-white z-10 shrink-0">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {initialData ? 'Edit Aplikasi' : 'Tambah Aplikasi Baru'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">Lengkapi detail informasi aplikasi di bawah ini.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 p-2.5 rounded-full transition-colors">
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>
        
        {/* Body Modal (Scrollable) */}
        <div className="overflow-y-auto">
          <form id="portal-form" onSubmit={handleSubmit} className="p-8 space-y-8">
            
            {/* Logo Section */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <label className="block text-[14px] font-bold text-slate-800 mb-4 uppercase tracking-wide">Logo Aplikasi</label>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-28 h-28 bg-white border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center flex-col text-slate-400 shrink-0 shadow-sm">
                  <ImageIcon size={32} className="mb-2 opacity-50" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Belum ada</span>
                </div>
                <div className="flex-1 w-full text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <label htmlFor="logo-upload" className="bg-white border-2 border-slate-200 hover:border-blue-500 hover:text-blue-600 text-slate-700 px-6 py-3 rounded-xl text-sm font-bold cursor-pointer transition-all flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center">
                      <UploadCloud size={18} /> Pilih File Logo
                    </label>
                    <span className="text-sm text-slate-500 font-medium truncate max-w-[200px]">{logo ? logo.name : 'Tidak ada file'}</span>
                    <input id="logo-upload" type="file" accept=".png, .jpg, .jpeg, .svg" className="hidden" onChange={handleFileChange} />
                  </div>
                  <p className="text-[12px] text-slate-500 mt-3 leading-relaxed">Format: PNG, JPG, atau SVG. Maksimal 500 KB. Rasio 1:1 disarankan. Jika dikosongkan, sistem akan menampilkan inisial nama aplikasi.</p>
                </div>
              </div>
            </div>

            {/* Input Fields */}
            <div className="space-y-6">
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Nama Aplikasi</label>
                <input type="text" name="nama" value={formData.nama} onChange={handleChange} required className="w-full border-2 border-slate-200 rounded-xl px-4 py-3.5 text-[15px] font-semibold text-slate-900 focus:ring-0 focus:border-blue-500 outline-none transition-all placeholder-slate-400 placeholder:font-normal" placeholder="Contoh: SIMPEG" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">URL Akses</label>
                  <input type="url" name="url" value={formData.url} onChange={handleChange} required className="w-full border-2 border-slate-200 rounded-xl px-4 py-3.5 text-[15px] font-semibold text-slate-900 focus:ring-0 focus:border-blue-500 outline-none transition-all placeholder-slate-400 placeholder:font-normal" placeholder="https://simpeg.bulelengkab.go.id" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Urutan Tampil</label>
                  <input type="number" name="urutan" value={formData.urutan} onChange={handleChange} required min="1" max="999" className="w-full border-2 border-slate-200 rounded-xl px-4 py-3.5 text-[15px] font-semibold text-slate-900 focus:ring-0 focus:border-blue-500 outline-none transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Deskripsi Singkat</label>
                <textarea name="deskripsi_singkat" rows={3} value={formData.deskripsi_singkat} onChange={handleChange} required className="w-full border-2 border-slate-200 rounded-xl px-4 py-3.5 text-[15px] font-semibold text-slate-900 focus:ring-0 focus:border-blue-500 outline-none transition-all placeholder-slate-400 placeholder:font-normal resize-none" placeholder="Jelaskan secara singkat fungsi aplikasi ini..."></textarea>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Status Publikasi</label>
                <div className="flex items-center gap-3 bg-slate-50 border-2 border-slate-200 rounded-xl px-5 py-3.5 w-full sm:w-max">
                  <input 
                    type="checkbox" 
                    id="status-aktif"
                    checked={formData.status === '1'} 
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked ? '1' : '0' })}
                    className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer" 
                  />
                  <label htmlFor="status-aktif" className="text-[15px] font-bold text-slate-700 cursor-pointer select-none">Tampilkan ke Publik (Aktif)</label>
                </div>
              </div>
            </div>

          </form>
        </div>

        {/* Footer Modal */}
        <div className="px-8 py-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
          <button type="button" onClick={onClose} className="px-6 py-3 text-[15px] font-bold text-slate-600 bg-white border-2 border-slate-200 hover:bg-slate-100 hover:text-slate-800 rounded-xl transition-all">
            Batal
          </button>
          <button type="submit" form="portal-form" disabled={isLoading} className="px-8 py-3 text-[15px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-2 transition-all shadow-[0_8px_20px_-6px_rgba(37,99,235,0.5)] active:scale-[0.98] disabled:opacity-70 disabled:shadow-none">
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : null} 
            {isLoading ? 'Menyimpan...' : 'Simpan Data'}
          </button>
        </div>
      </div>
    </div>
  );
}