// src/components/admin/pengaduan/KategoriModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/axios';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function KategoriModal({ isOpen, onClose, onSuccess, editData }: any) {
  const [namaKategori, setNamaKategori] = useState('');
  const [urutan, setUrutan] = useState(1);
  const [bidangId, setBidangId] = useState('');
  const [bidangList, setBidangList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/bidang').then(res => {
      setBidangList(res?.data?.data || res?.data || res || []);
    }).catch((error) => {
      console.error("Gagal ambil bidang:", error);
      showToast.error({ message: "Gagal memuat data bidang" });
    });

    if (editData) {
      setNamaKategori(editData.nama_kategori || '');
      setUrutan(editData.urutan || 1);
      setBidangId(editData.bidang_id || '');
    } else {
      setNamaKategori('');
      setUrutan(1);
      setBidangId('');
    }
  }, [editData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKategori || !bidangId) return showToast.warning({ message: 'Nama Kategori dan Bidang wajib diisi!' });
    
    setIsLoading(true);
    try {
      const payload = { nama_kategori: namaKategori, urutan: Number(urutan), bidang_id: bidangId };
      
      if (editData) {
        await api.put(`/admin/kategori-pengaduan/${editData.id}`, payload);
        showToast.success({ 
          title: 'Berhasil Diperbarui',
          message: 'Kategori berhasil diperbarui!' 
        });
      } else {
        await api.post('/admin/kategori-pengaduan', payload);
        showToast.success({ 
          title: 'Berhasil Ditambahkan',
          message: 'Kategori berhasil ditambahkan!' 
        });
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      showToast.error({ 
        title: 'Gagal Menyimpan',
        message: error?.response?.data?.message || 'Terjadi kesalahan saat menyimpan.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card padding="none" className="rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{editData ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"><X size={18}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori <span className="text-danger-500">*</span></label>
            <input 
              type="text" value={namaKategori} onChange={e => setNamaKategori(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-700 focus:border-primary-700 focus:outline-none" 
              placeholder="Contoh: Keterlambatan Proses Pensiun"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bidang Penanggung Jawab <span className="text-danger-500">*</span></label>
            <select 
              value={bidangId} onChange={e => setBidangId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-700 focus:border-primary-700 bg-white focus:outline-none"
            >
              <option value="">-- Pilih Bidang --</option>
              {bidangList.map((b: any) => (
                <option key={b.id} value={b.id}>{b.nama_bidang}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Urutan Tampil</label>
            <input 
              type="number" value={urutan} onChange={e => setUrutan(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-700 focus:border-primary-700 focus:outline-none" 
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isLoading}>
              {!isLoading && <Save size={16} />} Simpan
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}