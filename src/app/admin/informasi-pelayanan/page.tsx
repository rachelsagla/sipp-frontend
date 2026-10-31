'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, EyeOff, Eye, Pencil, Trash2, RotateCcw, FileText } from 'lucide-react';
import { getAdminLayanan, getAdminKategori, createLayanan, updateLayanan, deleteLayanan, toggleStatusLayanan, restoreLayanan } from '@/lib/api/layanan';
import LayananFormModal from '@/components/admin/LayananFormModal';
import DokumenModal from '@/components/admin/DokumenModal';
import toast from 'react-hot-toast';

// Format tanggal
const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(dateString));
};

export default function InformasiPelayananPage() {
  const [layanan, setLayanan] = useState<any[]>([]);
  const [kategori, setKategori] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // State Modal
  const [isLayananModalOpen, setIsLayananModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [isDokumenModalOpen, setIsDokumenModalOpen] = useState(false);
  const [selectedLayanan, setSelectedLayanan] = useState<any>(null);

  // State Pagination & Trash
  const [currentPage, setCurrentPage] = useState(1);
  const [showTrash, setShowTrash] = useState(false);

  const fetchData = async (page = 1) => {
    try {
      setLoading(true);
      const params: any = { page };
      if (searchQuery) params.search = searchQuery;
      if (showTrash) params.trashed = '1';

      const [resLayanan, dataKategori] = await Promise.all([
        getAdminLayanan(params),
        getAdminKategori()
      ]);
      
      setLayanan(resLayanan.data || []);
      setMeta(resLayanan.meta || null);
      setKategori(dataKategori);
    } catch (error) {
      toast.error('Gagal memuat data dari server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage, showTrash]);

  const handleDelete = async (id: string, judul: string) => {
    if (confirm(`Yakin ingin memindahkan "${judul}" ke tempat sampah?`)) {
      try {
        await deleteLayanan(id);
        toast.success('Layanan dipindah ke tempat sampah!');
        fetchData(currentPage); 
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleRestore = async (id: string) => {
    if (confirm(`Pulihkan layanan ini?`)) {
      try {
        await restoreLayanan(id);
        toast.success('Layanan berhasil dipulihkan!');
        fetchData(currentPage);
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Gagal memulihkan data');
      }
    }
  };

  const handleToggleVisibility = async (id: string, currentStatus: string) => {
    try {
      await toggleStatusLayanan(id);
      const isPublished = currentStatus === 'published';
      toast(isPublished ? 'Layanan dipindah ke Draft' : 'Layanan berhasil Diterbitkan', { icon: isPublished ? '🙈' : '👁️' });
      fetchData(currentPage);
    } catch (error) {
      toast.error('Gagal mengubah status');
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (editData) {
        await updateLayanan(editData.id, payload);
        toast.success('Layanan berhasil diubah!');
      } else {
        await createLayanan(payload);
        toast.success('Layanan baru berhasil ditambahkan!');
      }
      fetchData(currentPage);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan data');
      throw error;
    }
  };

  const openAddModal = () => { setEditData(null); setIsLayananModalOpen(true); };
  const openEditModal = (data: any) => { setEditData(data); setIsLayananModalOpen(true); };
  const openDokumenModal = (data: any) => { setSelectedLayanan(data); setIsDokumenModalOpen(true); };

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex gap-2">
          <button onClick={openAddModal} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
            <Plus size={16} /> Tambah Layanan
          </button>
          <button 
            onClick={() => { setShowTrash(!showTrash); setCurrentPage(1); }} 
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition border ${showTrash ? 'bg-red-50 text-red-600 border-red-200' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}
          >
            <Trash2 size={16} /> {showTrash ? 'Kembali ke Daftar' : 'Tempat Sampah'}
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
          <input 
            type="text" placeholder="Cari layanan..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchData(1)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" 
          />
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
                <th className="px-6 py-4 text-center">Dokumen</th>
                <th className="px-6 py-4">Diperbarui</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Memuat data...</td></tr>
              ) : layanan.length > 0 ? (
                layanan.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{item.judul}</p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">{item.deskripsi}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.kategori?.nama_kategori || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {item.status === 'published' ? 'Diterbitkan' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {/* TOMBOL DOKUMEN */}
                      <button 
                        onClick={() => openDokumenModal(item)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                      >
                        <FileText size={14} /> {item.jumlah_dokumen || 0} dokumen
                      </button>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{formatDate(item.updated_at)}</td>
                    <td className="px-6 py-4 flex justify-end gap-3">
                      {showTrash ? (
                        <button onClick={() => handleRestore(item.id)} className="text-gray-400 hover:text-green-600 flex items-center gap-1" title="Pulihkan">
                          <RotateCcw size={16} /> <span className="text-xs">Pulihkan</span>
                        </button>
                      ) : (
                        <>
                          <button onClick={() => handleToggleVisibility(item.id, item.status)} className="text-gray-400 hover:text-gray-700">
                            {item.status === 'published' ? <Eye size={16} /> : <EyeOff size={16} />}
                          </button>
                          <button onClick={() => openEditModal(item)} className="text-gray-400 hover:text-blue-600">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => handleDelete(item.id, item.judul)} className="text-gray-400 hover:text-red-600">
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Tidak ada data ditemukan.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {meta && meta.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
            <span className="text-sm text-gray-600">Halaman {meta.current_page} dari {meta.last_page}</span>
            <div className="flex gap-2">
              <button disabled={meta.current_page === 1} onClick={() => setCurrentPage(meta.current_page - 1)} className="px-3 py-1 border rounded bg-white text-sm disabled:opacity-50 hover:bg-gray-100">Previous</button>
              <button disabled={meta.current_page === meta.last_page} onClick={() => setCurrentPage(meta.current_page + 1)} className="px-3 py-1 border rounded bg-white text-sm disabled:opacity-50 hover:bg-gray-100">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Panggil Modal Layanan */}
      <LayananFormModal 
        isOpen={isLayananModalOpen} 
        onClose={() => setIsLayananModalOpen(false)} 
        initialData={editData}
        kategoriList={kategori}
        onSubmit={handleSave}
      />

      {/* Panggil Modal Dokumen */}
      <DokumenModal 
        isOpen={isDokumenModalOpen}
        onClose={() => setIsDokumenModalOpen(false)}
        layananId={selectedLayanan?.id}
        layananJudul={selectedLayanan?.judul}
      />
    </div>
  );
}