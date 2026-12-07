// src/components/admin/pengaturan/TabRunningText.tsx
'use client';

import { useState, useEffect } from 'react';
import { Type, Info, Save, Loader2, Eye, EyeOff, Megaphone } from 'lucide-react';
import { showToast } from '@/lib/toast';
import { fetchPengaturan, updateRunningText } from '@/lib/api/pengaturan';

export default function TabRunningText() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [teks, setTeks] = useState('');
  const [aktif, setAktif] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPengaturan();
        const rt = response?.data?.running_text;
        setTeks(rt?.teks || '');
        setAktif(rt?.aktif ?? false);
      } catch (error) {
        showToast.error({ message: 'Gagal memuat data running text' });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (teks.trim() === '') {
      showToast.error({ message: 'Teks running wajib diisi.' });
      return;
    }

    setIsSaving(true);
    try {
      await updateRunningText({ running_text: teks, running_text_aktif: aktif });
      showToast.success({ message: 'Running text berhasil disimpan' });
    } catch (error: any) {
      showToast.error({ message: error?.response?.data?.message || 'Gagal menyimpan running text' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
        <p>Memuat data running text...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
            <Megaphone size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-800">Running Text Beranda</h2>
            <p className="text-sm text-gray-500">Teks berjalan yang tampil di bagian atas halaman publik.</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${aktif ? 'bg-success-50 text-success-700' : 'bg-gray-100 text-gray-600'}`}>
          {aktif ? 'Aktif' : 'Nonaktif'}
        </span>
      </div>

      {/* Preview Section (Mockup sesuai prototype) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Preview</label>
        <div className="relative bg-gray-900 rounded-lg overflow-hidden px-6 py-5">
          {teks.trim() !== '' ? (
            <div className="relative w-full max-w-lg overflow-hidden flex items-center">
              {/* Gradient Fade Kiri */}
              <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-black/50 to-transparent z-10 pointer-events-none"></div>

              {/* Teks Berjalan (sama seperti di beranda) */}
              <div className="flex whitespace-nowrap animate-marquee">
                <span className="text-xs md:text-sm font-medium tracking-widest text-amber-400/90 pr-12">
                  {teks} •
                </span>
                <span className="text-xs md:text-sm font-medium tracking-widest text-amber-400/90 pr-12">
                  {teks} •
                </span>
              </div>

              {/* Gradient Fade Kanan */}
              <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-black/50 to-transparent z-10 pointer-events-none"></div>
            </div>
          ) : (
            <span className="text-gray-300 italic text-sm">Teks running text belum diisi...</span>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-1">Tampilan sama seperti di halaman beranda publik.</p>
      </div>

      {/* Input Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Isi Teks <span className="text-gray-400 font-normal">(maks 500 karakter)</span>
        </label>
        <div className="relative">
          <textarea
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            maxLength={500}
            rows={3}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all resize-none pb-8"
            placeholder="Masukkan teks pengumuman atau informasi penting..."
          />
          <span className="absolute bottom-3 right-4 text-xs text-gray-400 font-medium bg-white px-1">
            {teks.length}/500
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
          <Info size={14} /> Emoji & simbol diperbolehkan.
        </p>
      </div>

      {/* Toggle Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Status Tampil</label>
        <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50/50">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAktif(!aktif)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${aktif ? 'bg-primary-700' : 'bg-gray-300'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${aktif ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              {aktif ? <Eye size={16} /> : <EyeOff size={16} />}
              Tampilkan di beranda
            </div>
          </div>
          <span className={`text-xs font-medium ${aktif ? 'text-success-600' : 'text-gray-500'}`}>
            {aktif ? 'Tampil' : 'Disembunyikan'}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end pt-4 border-t border-gray-100">
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-6 py-2.5 rounded-lg font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {isSaving ? 'Menyimpan...' : 'Simpan Running Text'}
        </button>
      </div>
    </form>
  );
}