// src/components/admin/pengaturan/TabLogo.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, Upload, Trash2, Loader2, AlertTriangle, X } from 'lucide-react';
import { showToast } from '@/lib/toast';
import { fetchPengaturan, uploadLogo, deleteLogo } from '@/lib/api/pengaturan';

export default function TabLogo() {
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  const [showModal, setShowModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPengaturan();
        setLogoUrl(response?.data?.logo_url || '');
      } catch (error) {
        showToast.error({ message: 'Gagal memuat data logo' });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi Frontend: Tipe File
    const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      showToast.error({ message: 'Format file harus PNG, JPG, atau SVG' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validasi Frontend: Ukuran File (Max 500KB)
    if (file.size > 500 * 1024) {
      showToast.error({ message: 'Ukuran file maksimal 500 KB' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const response = await uploadLogo(file);
      setLogoUrl(response?.data?.logo_url || '');
      showToast.success({ message: 'Logo berhasil diunggah' });
    } catch (error: any) {
      showToast.error({ message: error?.response?.data?.message || 'Gagal mengunggah logo' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteLogo();
      setLogoUrl('');
      showToast.success({ message: 'Logo berhasil dihapus' });
      setShowModal(false);
    } catch (error: any) {
      showToast.error({ message: error?.response?.data?.message || 'Gagal menghapus logo' });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
        <p>Memuat data logo...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
          <ImageIcon size={20} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-800">Logo Instansi</h2>
          <p className="text-sm text-gray-500">Logo yang tampil di header publik. PNG/JPG/SVG, maks 500 KB.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Preview Area */}
        <div className="w-full md:w-48 h-48 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center bg-gray-50 overflow-hidden relative shrink-0">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo Instansi" className="max-w-full max-h-full object-contain p-2" />
          ) : (
            <div className="text-center text-gray-400 flex flex-col items-center">
              <ImageIcon size={32} className="mb-2 opacity-50" />
              <span className="text-sm">Belum ada logo</span>
            </div>
          )}
          {isUploading && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center backdrop-blur-sm">
              <Loader2 size={24} className="animate-spin text-primary-700" />
            </div>
          )}
        </div>

        {/* Actions Area */}
        <div className="flex-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload Logo Baru</label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-70"
              >
                <Upload size={16} /> {isUploading ? 'Mengunggah...' : 'Choose File'}
              </button>
              {!logoUrl && <span className="text-sm text-gray-500">No file chosen</span>}
            </div>
            <p className="text-xs text-gray-400 mt-2">Rekomendasi: PNG transparan atau SVG dengan rasio 1:1.</p>
          </div>

          {logoUrl && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 text-danger-600 hover:text-danger-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-danger-200 hover:bg-danger-50"
            >
              <Trash2 size={16} /> Hapus Logo
            </button>
          )}
        </div>
      </div>

      {/* CUSTOM MODAL: Konfirmasi Hapus */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-danger-50 text-danger-600 rounded-full">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Hapus Logo Instansi?</h3>
                  <p className="text-sm text-gray-500 mt-1">Tindakan ini tidak dapat dibatalkan. Logo akan dihapus dari penyimpanan server.</p>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-danger-600 rounded-lg hover:bg-danger-700 disabled:opacity-70"
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}