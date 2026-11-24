// src/components/admin/pengaturan/TabProfilKontak.tsx
'use client';

import { useState, useEffect } from 'react';
import { 
  MapPin, Phone, Mail, Clock, Users, UserCircle, Save, Loader2 
} from 'lucide-react';
import { showToast } from '@/lib/toast';
import { fetchPengaturan, updatePengaturan } from '@/lib/api/pengaturan';

export default function TabProfilKontak() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // State Form (Sesuai payload API)
  const [formData, setFormData] = useState({
    kontak_alamat: '',
    kontak_telepon: '',
    kontak_email: '',
    kontak_jam: '',
    jumlah_pegawai: 0,
    kepala_badan_nama: '',
    kepala_badan_nip: '',
  });

  // 1. Fetch Data saat komponen dimuat
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPengaturan();
        const data = response?.data; // Optional chaining
        
        setFormData({
          kontak_alamat: data?.kontak?.alamat || '',
          kontak_telepon: data?.kontak?.telepon || '',
          kontak_email: data?.kontak?.email || '',
          kontak_jam: data?.kontak?.jam || '',
          jumlah_pegawai: data?.beranda?.jumlah_pegawai || 0,
          kepala_badan_nama: data?.kepala_badan?.nama || '',
          kepala_badan_nip: data?.kepala_badan?.nip || '',
        });
      } catch (error) {
        showToast.error({ message: 'Gagal memuat data pengaturan' });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // 2. Handle Perubahan Input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'jumlah_pegawai' ? parseInt(value) || 0 : value,
    }));
  };

  // 3. Handle Submit (PUT /admin/pengaturan)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Validasi sederhana di FE
      if (formData.jumlah_pegawai < 1) {
        throw new Error('Jumlah pegawai minimal 1');
      }

      await updatePengaturan({
        ...formData,
        jumlah_pegawai: Number(formData.jumlah_pegawai),
      });
      
      showToast.success({ message: 'Profil & Kontak berhasil disimpan' });
    } catch (error: any) {
      const errorMessage = error?.response?.data?.errors?.kontak_email?.[0] 
        || error?.response?.data?.message 
        || error?.message 
        || 'Gagal menyimpan pengaturan';
      showToast.error({ message: errorMessage });
    } finally {
      setIsSaving(false);
    }
  };

  // Tampilan Loading (Skeleton)
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
        <p>Memuat data profil & kontak...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* SECTION 1: KONTAK INSTANSI */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
            <Phone size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-800">Kontak BKPSDM</h2>
            <p className="text-sm text-gray-500">Informasi ini tampil di header, footer, dan beranda publik.</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Alamat */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <MapPin size={16} className="text-gray-400" /> Alamat
            </label>
            <textarea
              name="kontak_alamat"
              value={formData.kontak_alamat}
              onChange={handleChange}
              rows={3}
              placeholder="Masukkan alamat lengkap..."
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Telepon */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Phone size={16} className="text-gray-400" /> Telepon
              </label>
              <input
                type="text"
                name="kontak_telepon"
                value={formData.kontak_telepon}
                onChange={handleChange}
                placeholder="(0362) XXXXXXX"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all"
              />
            </div>

            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Mail size={16} className="text-gray-400" /> Email
              </label>
              <input
                type="email"
                name="kontak_email"
                value={formData.kontak_email}
                onChange={handleChange}
                placeholder="email@bkpsdm.go.id"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all"
              />
            </div>
          </div>

          {/* Jam Layanan */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Clock size={16} className="text-gray-400" /> Jam Layanan
            </label>
            <input
              type="text"
              name="kontak_jam"
              value={formData.kontak_jam}
              onChange={handleChange}
              placeholder="Senin-Jumat 08.00-15.30 WITA"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* SECTION 2: DATA PEGAWAI & KEPALA BADAN */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
            <Users size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-800">Data Kepegawaian</h2>
            <p className="text-sm text-gray-500">Informasi jumlah pegawai dan pejabat instansi.</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Jumlah Pegawai */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Users size={16} className="text-gray-400" /> Jumlah Pegawai
            </label>
            <input
              type="number"
              name="jumlah_pegawai"
              min="1"
              max="999999"
              value={formData.jumlah_pegawai || ''}
              onChange={handleChange}
              placeholder="Contoh: 90"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all max-w-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nama Kepala Badan */}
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all"
              />
            </div>

            {/* NIP Kepala Badan */}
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-300 focus:border-primary-300 outline-none transition-all"
              />
            </div>
          </div>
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
          {isSaving ? 'Menyimpan...' : 'Simpan Profil & Kontak'}
        </button>
      </div>
    </form>
  );
}