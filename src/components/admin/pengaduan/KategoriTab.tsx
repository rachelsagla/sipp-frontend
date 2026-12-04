// src/components/admin/pengaduan/KategoriTab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/axios';
import KategoriModal from './KategoriModal';
import { getDaftarPengaduanAdmin } from '@/lib/api/pengaduan';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function KategoriTab() {
  const [kategori, setKategori] = useState<any[]>([]);
  const [pengaduanList, setPengaduanList] = useState<any[]>([]); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [resKategori, resPengaduan] = await Promise.all([
        api.get('/admin/kategori-pengaduan'),
        getDaftarPengaduanAdmin()
      ]);
      
      const listKategori = resKategori?.data?.data || resKategori?.data || resKategori || [];
      // Tampilkan sesuai nomor urutan (yang belum punya urutan ditaruh paling bawah)
      setKategori(
        Array.isArray(listKategori)
          ? [...listKategori].sort((a: any, b: any) => (a?.urutan ?? 9999) - (b?.urutan ?? 9999))
          : listKategori
      );
      setPengaduanList(resPengaduan?.data?.data || resPengaduan?.data || resPengaduan || []);
    } catch (error) {
      console.error(error);
      showToast.error({ message: 'Gagal memuat data' });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/admin/kategori-pengaduan/${deleteId}`);
      showToast.success({ message: 'Kategori berhasil dihapus' });
      fetchData();
    } catch (error: any) {
      showToast.error({ message: error?.response?.data?.message || 'Gagal menghapus kategori' });
    } finally {
      setDeleteId(null);
    }
  };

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
        <Button
          variant="primary"
          onClick={() => { setEditData(null); setIsModalOpen(true); }}
        >
          <Plus size={16} /> Tambah Kategori
        </Button>
      </div>
      
      <Card padding="none" className="overflow-hidden">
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
                
                <td className="p-4 text-center text-gray-600">
                  {getUsageCount(item.id)} pengaduan
                </td>

                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button 
                      onClick={() => { setEditData(item); setIsModalOpen(true); }}
                      className="p-1.5 text-primary-700 hover:bg-primary-50 rounded"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => setDeleteId(item.id)}
                      className="p-1.5 text-danger-600 hover:bg-danger-50 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <KategoriModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchData} 
        editData={editData} 
      />

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card padding="none" className="rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <Trash2 size={40} className="text-danger-500 mx-auto mb-4" />
            <h3 className="text-base font-bold text-gray-900 mb-2">Hapus Kategori?</h3>
            <p className="text-sm text-gray-500 mb-6">Data yang dihapus tidak dapat dikembalikan.</p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => setDeleteId(null)}>Batal</Button>
              <Button variant="danger" onClick={handleDelete}>Ya, Hapus</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}