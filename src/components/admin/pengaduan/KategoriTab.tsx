'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import KategoriModal from './KategoriModal';
import { getDaftarPengaduanAdmin } from '@/lib/api/pengaduan'; // Import API Pengaduan

export default function KategoriTab() {
  const [kategori, setKategori] = useState<any[]>([]);
  const [pengaduanList, setPengaduanList] = useState<any[]>([]); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      // Tarik data kategori & data pengaduan secara bersamaan
      const [resKategori, resPengaduan] = await Promise.all([
        api.get('/admin/kategori-pengaduan'),
        getDaftarPengaduanAdmin()
      ]);
      
      setKategori(resKategori?.data?.data || resKategori?.data || resKategori || []);
      setPengaduanList(resPengaduan?.data?.data || resPengaduan?.data || resPengaduan || []);
    } catch (error) {
      console.error(error);
      toast.error('Gagal memuat data');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/admin/kategori-pengaduan/${deleteId}`);
      toast.success('Kategori berhasil dihapus');
      fetchData(); // Refresh data
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal menghapus kategori');
    } finally {
      setDeleteId(null);
    }
  };

  // Fungsi untuk menghitung pemakaian secara otomatis
  const getUsageCount = (kategoriId: string) => {
    if (!pengaduanList) return 0;
    return pengaduanList.filter((p: any) => 
      p.kategori_id === kategoriId || p.kategori?.id === kategoriId
    ).length;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">Kategori menentukan bidang yang menangani pengaduan.</p>
        <button 
          onClick={() => { setEditData(null); setIsModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <Plus size={16} /> Tambah Kategori
        </button>
      </div>
      
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
              <th className="p-4 font-semibold text-center w-16">No</th>
              <th className="p-4 font-semibold">Nama Kategori</th>
              <th className="p-4 font-semibold">Bidang</th>
              <th className="p-4 font-semibold text-center">Pemakaian</th>
              <th className="p-4 font-semibold text-center w-24">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {kategori.map((item: any, index: number) => (
              <tr key={item?.id} className="hover:bg-gray-50">
                <td className="p-4 text-center text-gray-500">{index + 1}</td>
                <td className="p-4 font-medium text-gray-800">{item?.nama_kategori}</td>
                <td className="p-4 text-gray-600">{item?.bidang?.nama_bidang || '-'}</td>
                
                {/* MENGGUNAKAN FUNGSI HITUNG OTOMATIS */}
                <td className="p-4 text-center text-gray-600">
                  {getUsageCount(item.id)} pengaduan
                </td>

                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button 
                      onClick={() => { setEditData(item); setIsModalOpen(true); }}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => setDeleteId(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <KategoriModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchData} 
        editData={editData} 
      />

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <Trash2 size={40} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Kategori?</h3>
            <p className="text-sm text-gray-500 mb-6">Data yang dihapus tidak dapat dikembalikan.</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Batal</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}