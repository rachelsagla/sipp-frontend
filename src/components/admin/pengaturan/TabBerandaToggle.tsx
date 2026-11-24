// src/components/admin/pengaturan/TabBerandaToggle.tsx
'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Save, Loader2, Eye, EyeOff, Check } from 'lucide-react';
import { showToast } from '@/lib/toast';
import { fetchPengaturan, updatePengaturan } from '@/lib/api/pengaturan';

export default function TabBerandaToggle() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // State Form (4 Toggle Boolean)
  const [formData, setFormData] = useState({
    kartu_pengaduan: true,
    kartu_survei: true,
    kartu_pegawai: true,
    kartu_kontak: true,
  });

  // 1. Fetch Data saat komponen dimuat
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPengaturan();
        const beranda = response?.data?.beranda;
        
        setFormData({
          kartu_pengaduan: beranda?.kartu_pengaduan ?? true,
          kartu_survei: beranda?.kartu_survei ?? true,
          kartu_pegawai: beranda?.kartu_pegawai ?? true,
          kartu_kontak: beranda?.kartu_kontak ?? true,
        });
      } catch (error) {
        showToast.error({ message: 'Gagal memuat pengaturan tampilan beranda' });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // 2. Handle Toggle
  const toggleSwitch = (key: keyof typeof formData) => {
    setFormData((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // 3. Handle Submit (PUT /admin/pengaturan)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updatePengaturan(formData);
      showToast.success({ message: 'Tampilan beranda berhasil disimpan' });
    } catch (error: any) {
      showToast.error({ message: error?.response?.data?.message || 'Gagal menyimpan tampilan beranda' });
    } finally {
      setIsSaving(false);
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
        <p>Memuat pengaturan tampilan beranda...</p>
      </div>
    );
  }

  // Data Konfigurasi Kartu
  const kartuList = [
    { key: 'kartu_pengaduan', label: 'Kartu Pengaduan' },
    { key: 'kartu_survei', label: 'Kartu Survei' },
    { key: 'kartu_pegawai', label: 'Kartu Jumlah Pegawai' },
    { key: 'kartu_kontak', label: 'Kartu Kontak / Jam Layanan' },
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
          <LayoutDashboard size={20} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-800">Tampilan Beranda</h2>
          <p className="text-sm text-gray-500">Atur infografis dan kartu yang tampil di halaman beranda publik.</p>
        </div>
      </div>

      {/* Toggle Grid */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Kartu Infografis yang Ditampilkan
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kartuList.map((kartu) => {
            const isActive = formData[kartu.key];
            
            return (
              <div
                key={kartu.key}
                onClick={() => toggleSwitch(kartu.key)}
                className={`
                  flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-200 select-none
                  ${isActive 
                    ? 'border-primary-300 bg-primary-50/30' 
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}
                `}
              >
                <div className="flex items-center gap-3">
                  {/* Custom Checkbox/Toggle Visual */}
                  <div className={`flex items-center justify-center w-5 h-5 rounded border transition-colors ${isActive ? 'bg-primary-700 border-primary-700 text-white' : 'bg-white border-gray-300'}`}>
                    {isActive && <Check size={14} strokeWidth={3} />}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {isActive ? (
                      <Eye size={16} className="text-primary-700" />
                    ) : (
                      <EyeOff size={16} className="text-gray-400" />
                    )}
                    <span className={`text-sm font-medium ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>
                      {kartu.label}
                    </span>
                  </div>
                </div>

                {/* Badge Status */}
                <span className={`
                  px-3 py-1 rounded-full text-xs font-medium transition-colors
                  ${isActive ? 'bg-success-50 text-success-700' : 'bg-gray-200 text-gray-500'}
                `}>
                  {isActive ? 'Tampil' : 'Disembunyikan'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end pt-6 border-t border-gray-100">
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-6 py-2.5 rounded-lg font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {isSaving ? 'Menyimpan...' : 'Simpan Beranda'}
        </button>
      </div>
    </form>
  );
}