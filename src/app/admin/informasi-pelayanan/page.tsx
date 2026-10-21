'use client';

import { useState } from 'react';
import { Plus, Search, EyeOff, Eye, Pencil, Trash2 } from 'lucide-react';
import LayananFormModal from '@/components/admin/LayananFormModal';
import toast from 'react-hot-toast';

// Data Dummy Awal
const DUMMY_LAYANAN = [
  { id: 1, judul: 'Kenaikan Gaji Berkala', deskripsi: 'Layanan kenaikan gaji berkala bagi ASN...', kategori: 'KGB', dokumen: 2, tanggal: '20 Oktober 2026', isVisible: true },
  { id: 2, judul: 'Cuti Pegawai', deskripsi: 'Pengajuan cuti tahunan, cuti besar...', kategori: 'Cuti', dokumen: 2, tanggal: '20 Oktober 2026', isVisible: true },
];

export default function InformasiPelayananPage() {
  const [layanan, setLayanan] = useState(DUMMY_LAYANAN);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  // Fungsi untuk memfilter data berdasarkan pencarian
  const filteredLayanan = layanan.filter((item) =>
    item.judul.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Simulasi Hapus
  const handleDelete = (id: number, judul: string) => {
    if (confirm(`Yakin ingin menghapus "${judul}"?`)) {
      setLayanan(layanan.filter((item) => item.id !== id));
      toast.success('Data berhasil dihapus!');
    }
  };

  // Simulasi Sembunyikan/Tampilkan
   // Simulasi Sembunyikan/Tampilkan
  const handleToggleVisibility = (id: number) => {
    // 1. Cari data layanan yang diklik
    const selectedItem = layanan.find((item) => item.id === id);
    
    if (selectedItem) {
      // 2. Tentukan status baru (kebalikan dari status sekarang)
      const newStatus = !selectedItem.isVisible;
      
      // 3. Munculkan notifikasi
      toast(newStatus ? 'Layanan ditampilkan' : 'Layanan disembunyikan', {
        icon: newStatus ? '👁️' : '',
      });
    }

    // 4. Update state datanya
    setLayanan(
      layanan.map((item) => 
        item.id === id ? { ...item, isVisible: !item.isVisible } : item
      )
    );
  };
  const openAddModal = () => { setEditData(null); setIsModalOpen(true); };
  const openEditModal = (data: any) => { setEditData(data); setIsModalOpen(true); };

  return (
    <div>
      {/* Tombol & Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <button onClick={openAddModal} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
          <Plus size={16} /> Tambah Layanan
        </button>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            {/* Input Search yang sudah terhubung */}
            <input 
              type="text" 
              placeholder="Cari layanan..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" 
            />
          </div>
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-blue-500 bg-white">
            <option>Semua Kategori</option>
          </select>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
              <tr>
                <th className="px-6 py-4">Layanan</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Dokumen</th>
                <th className="px-6 py-4">Diperbarui</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredLayanan.length > 0 ? (
                filteredLayanan.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{item.judul}</p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">{item.deskripsi}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.kategori}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${item.isVisible ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {item.isVisible ? 'Diterbitkan' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-blue-600">{item.dokumen} dokumen</td>
                    <td className="px-6 py-4 text-gray-500">{item.tanggal}</td>
                    <td className="px-6 py-4 flex justify-end gap-3">
                      <button onClick={() => handleToggleVisibility(item.id)} className="text-gray-400 hover:text-gray-700">
                        {item.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                      </button>
                      <button onClick={() => openEditModal(item)} className="text-gray-400 hover:text-blue-600">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(item.id, item.judul)} className="text-gray-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    Tidak ada layanan yang cocok dengan pencarian "{searchQuery}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panggil Modal dengan fungsi untuk menambah data ke tabel */}
        <LayananFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editData}
        onSubmit={(newData) => {
          if (editData) {
            // Logika Edit
            setLayanan(layanan.map(item => item.id === editData.id ? { ...item, judul: newData.judul, deskripsi: newData.deskripsi } : item));
            toast.success('Layanan berhasil diubah!');
          } else {
            // Logika Tambah data ke tabel
            const newId = layanan.length + 1;
            setLayanan([...layanan, { 
              id: newId, 
              judul: newData.judul, 
              deskripsi: newData.deskripsi, 
              kategori: 'Umum', 
              dokumen: 0, 
              tanggal: 'Hari ini', 
              isVisible: true 
            }]);
            toast.success('Layanan baru berhasil ditambahkan!');
          }
        }}
      />
    </div>
  );
}