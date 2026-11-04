'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/axios';

export default function KategoriModal({ isOpen, onClose, onSuccess, editData }: any) {
  const [namaKategori, setNamaKategori] = useState('');
  const [urutan, setUrutan] = useState(1);
  const [bidangId, setBidangId] = useState('');
  const [bidangList, setBidangList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Ambil data bidang dari API untuk dropdown
    api.get('/admin/bidang').then(res => {
      setBidangList(res?.data?.data || res?.data || res || []);
    }).catch((error) => {
      console.error("Gagal ambil bidang:", error);
      toast.error("Gagal memuat data bidang");
    });

    // Jika mode Edit, isi form dengan data yang mau diedit
    if (editData) {
      setNamaKategori(editData.nama_kategori || '');
      setUrutan(editData.urutan || 1);
      setBidangId(editData.bidang_id || '');
    } else {
      // Jika mode Tambah, kosongkan form
      setNamaKategori('');
      setUrutan(1);
      setBidangId('');
    }
  }, [editData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKategori || !bidangId) return toast.error('Nama Kategori dan Bidang wajib diisi!');
    
    setIsLoading(true);
    try {
      const payload = { nama_kategori: namaKategori, urutan: Number(urutan), bidang_id: bidangId };
      
      if (editData) {
        // Mode Edit
        await api.put(`/admin/kategori-pengaduan/${editData.id}`, payload);
        toast.success('Kategori berhasil diperbarui!');
      } else {
        // Mode Tambah
        await api.post('/admin/kategori-pengaduan', payload);
        toast.success('Kategori berhasil ditambahkan!');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">{editData ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"><X size={18}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori <span className="text-red-500">*</span></label>
            <input 
              type="text" value={namaKategori} onChange={e => setNamaKategori(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0088cc]" 
              placeholder="Contoh: Keterlambatan Proses Pensiun"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bidang Penanggung Jawab <span className="text-red-500">*</span></label>
            <select 
              value={bidangId} onChange={e => setBidangId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0088cc] bg-white"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0088cc]" 
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-[#0088cc] text-white rounded-lg text-sm font-medium hover:bg-[#0077b3] flex items-center gap-2">
              <Save size={16}/> {isLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}