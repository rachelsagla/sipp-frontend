// src/components/admin/pengaturan/TabDataPejabat.tsx
'use client';

import { useState, useEffect } from 'react';
import { UserCircle, Save, Loader2 } from 'lucide-react';
import { showToast } from '@/lib/toast';
import { fetchPengaturan, updatePengaturan } from '@/lib/api/pengaturan';

export default function TabDataPejabat() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // State Form (Sesuai payload API)
  const [formData, setFormData] = useState({
    kepala_badan_nama: '',
    kepala_badan_nip: '',
    kepala_badan_jabatan: '',
    kepala_badan_pangkat: '',
  });

  // 1. Fetch Data saat komponen dimuat
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPengaturan();
        const data = response?.data;

        setFormData({
          kepala_badan_nama: data?.kepala_badan?.nama || '',
          kepala_badan_nip: data?.kepala_badan?.nip || '',
          kepala_badan_jabatan: data?.kepala_badan?.jabatan || '',
          kepala_badan_pangkat: data?.kepala_badan?.pangkat || '',
        });
      } catch (error) {
        showToast.error({ message: 'Gagal memuat data pejabat' });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // 2. Handle Input Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 3. Handle Submit (PUT /admin/pengaturan)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updatePengaturan(formData);
      showToast.success({ message: 'Data pejabat berhasil disimpan' });
    } catch (error: any) {
      showToast.error({ message: error?.response?.data?.message || 'Gagal menyimpan data pejabat' });
    } finally {
      setIsSaving(false);
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
        <p>Memuat data pejabat...</p>
      </div>
    );
  }

  const inputClass =
    'w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
          <UserCircle size={20} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-800">Data Pejabat</h2>
          <p className="text-sm text-gray-500">Identitas pejabat yang tercantum pada dokumen PDF.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <UserCircle size={16} className="text-gray-400" /> Nama Kepala Badan
          </label>
          <input
            type="text"
            name="kepala_badan_nama"
            value={formData.kepala_badan_nama}
            onChange={handleChange}
            placeholder="Nama Lengkap & Gelar"
            className={inputClass}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <UserCircle size={16} className="text-gray-400" /> NIP Kepala Badan
          </label>
          <input
            type="text"
            name="kepala_badan_nip"
            value={formData.kepala_badan_nip}
            onChange={handleChange}
            placeholder="19700101 199501 1 001"
            className={inputClass}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <UserCircle size={16} className="text-gray-400" /> Jabatan
          </label>
          <input
            type="text"
            name="kepala_badan_jabatan"
            value={formData.kepala_badan_jabatan}
            onChange={handleChange}
            placeholder="Kepala Badan Kepegawaian dan Pengembangan SDM"
            className={inputClass}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <UserCircle size={16} className="text-gray-400" /> Pangkat / Golongan
          </label>
          <input
            type="text"
            name="kepala_badan_pangkat"
            value={formData.kepala_badan_pangkat}
            onChange={handleChange}
            placeholder="Pembina Utama Muda (IV/c)"
            className={inputClass}
          />
        </div>
      </div>

      {/* FOOTER: Tombol Simpan */}
      <div className="flex justify-end pt-4 border-t border-gray-100">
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
          {isSaving ? 'Menyimpan...' : 'Simpan Data Pejabat'}
        </button>
      </div>
    </form>
  );
}
