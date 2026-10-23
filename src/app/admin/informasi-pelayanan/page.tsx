'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, EyeOff, Eye, Pencil, Trash2 } from 'lucide-react';
import { 
  getAdminLayanan, 
  getAdminKategori, 
  createLayanan, 
  updateLayanan, 
  deleteLayanan, 
  toggleStatusLayanan 
} from '@/lib/api/layanan';
import LayananFormModal from '@/components/admin/LayananFormModal';
import toast from 'react-hot-toast';

export default function InformasiPelayananPage() {
  const [layanan, setLayanan] = useState<any[]>([]);
  const [kategori, setKategori] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  // 1. Ambil data Layanan & Kategori dari API
  const fetchData = async () => {
    try {
      setLoading(true);
      const [dataLayanan, dataKategori] = await Promise.all([
        getAdminLayanan(),
        getAdminKategori()
      ]);
      setLayanan(dataLayanan);
      setKategori(dataKategori);
    } catch (error) {
      toast.error('Gagal memuat data dari server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Fungsi Hapus (Soft Delete)
  const handleDelete = async (id: string, judul: string) => {
    if (confirm(`Yakin ingin memindahkan "${judul}" ke tempat sampah?`)) {
      try {
        await deleteLayanan(id);
        toast.success('Layanan berhasil dihapus!');
        fetchData(); // Refresh tabel
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  // 3. Fungsi Sembunyikan/Tampilkan (Toggle Status)
  const handleToggleVisibility = async (id: string, currentStatus: string) => {
    try {
      await toggleStatusLayanan(id);
      const isPublished = currentStatus === 'published';
      toast(isPublished ? 'Layanan dipindah ke Draft' : 'Layanan berhasil Diterbitkan', {
        icon: isPublished ? '🙈' : '👁️',
      });
      fetchData(); // Refresh tabel
    } catch (error) {
      toast.error('Gagal mengubah status');
    }
  };

  // 4. Fungsi Simpan (Tambah / Edit)
  const handleSave = async (payload: any) => {
    try {
      if (editData) {
        await updateLayanan(editData.id, payload);
        toast.success('Layanan berhasil diubah!');
      } else {
        await createLayanan(payload);
        toast.success('Layanan baru berhasil ditambahkan!');
      }
      fetchData(); // Refresh tabel
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan data');
      throw error; // Lempar error agar modal tahu proses gagal
    }
  };

  const openAddModal = () => { setEditData(null); setIsModalOpen(true); };
  const openEditModal = (data: any) => { setEditData(data); setIsModalOpen(true); };

  // Filter pencarian lokal
  const filteredLayanan = layanan.filter((item) =>
    item.judul?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <button onClick={openAddModal} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
          <Plus size={16} /> Tambah Layanan
        </button>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari layanan..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" 
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
              <tr>
                <th className="px-6 py-4">Layanan</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Diperbarui</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">Memuat data dari server...</td></tr>
              ) : filteredLayanan.length > 0 ? (
                filteredLayanan.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{item.judul}</p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">{item.deskripsi}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {item.kategori?.nama_kategori || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {item.status === 'published' ? 'Diterbitkan' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(item.updated_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 flex justify-end gap-3">
                      <button onClick={() => handleToggleVisibility(item.id, item.status)} className="text-gray-400 hover:text-gray-700" title="Sembunyikan/Tampilkan">
                        {item.status === 'published' ? <Eye size={16} /> : <EyeOff size={16} />}
                      </button>
                      <button onClick={() => openEditModal(item)} className="text-gray-400 hover:text-blue-600" title="Edit">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(item.id, item.judul)} className="text-gray-400 hover:text-red-600" title="Hapus">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Tidak ada layanan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PENTING: kategoriList dikirim ke modal agar tidak error */}
      <LayananFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editData}
        kategoriList={kategori} 
        onSubmit={handleSave}
      />
    </div>
  );
}