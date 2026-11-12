'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, Search, EyeOff, Eye, Pencil, Trash2, RotateCcw, 
  FileText, List, Tag, Archive, AlertTriangle, Loader2, X 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getAdminLayanan, getAdminKategori, createLayanan, updateLayanan, 
  deleteLayanan, toggleStatusLayanan, restoreLayanan, forceDeleteLayanan, deleteKategori
} from '@/lib/api/layanan';
import LayananFormModal from '@/components/admin/LayananFormModal';
import DokumenModal from '@/components/admin/DokumenModal';
import { useAuthStore } from '@/store/authStore';

// --- KOMPONEN MODAL KATEGORI (DIPERBAIKI) ---
function KategoriFormModal({ isOpen, onClose, onSuccess, initialData, kategoriList = [] }: any) {
  // State urutan kita ubah jadi string dulu biar bisa dikosongkan saat mengetik
  const [formData, setFormData] = useState<{ nama_kategori: string; urutan: string | number }>({ nama_kategori: '', urutan: '' });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({ nama_kategori: initialData.nama_kategori, urutan: String(initialData.urutan) });
    } else {
      setFormData({ nama_kategori: '', urutan: '' });
    }
  }, [initialData, isOpen]);

  // 👇 CEK APAKAH URUTAN SUDAH DIPAKAI KATEGORI LAIN 👇
  const isDuplicate = kategoriList.some(
    (k: any) => Number(k.urutan) === Number(formData.urutan) && k.id !== initialData?.id
  ) && formData.urutan !== '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDuplicate) return toast.error('Urutan sudah dipakai, silakan ganti angka lain.');
    if (!formData.urutan) return toast.error('Urutan wajib diisi.');

    setIsLoading(true);
    try {
      const { createKategori, updateKategori } = await import('@/lib/api/layanan');
      const payload = { nama_kategori: formData.nama_kategori, urutan: Number(formData.urutan) };
      
      if (initialData) {
        await updateKategori(initialData.id, payload);
        toast.success('Kategori berhasil diperbarui');
      } else {
        await createKategori(payload);
        toast.success('Kategori berhasil ditambahkan');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal menyimpan kategori');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-900">{initialData ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori <span className="text-red-500">*</span></label>
            <input
              type="text" required value={formData.nama_kategori} 
              onChange={(e) => setFormData({ ...formData, nama_kategori: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="Contoh: Kenaikan Pangkat"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Urutan Tampil</label>
            <input
              type="text" 
              inputMode="numeric"
              value={formData.urutan} 
              onChange={(e) => {
                // Hanya izinkan angka yang diketik
                const val = e.target.value.replace(/\D/g, '');
                setFormData({ ...formData, urutan: val });
              }}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 text-sm ${isDuplicate ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
              placeholder="Contoh: 1"
            />
            {/* 👇 PERINGATAN JIKA ANGKA DOBEL 👇 */}
            {isDuplicate && (
              <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                <AlertTriangle size={12} /> Urutan {formData.urutan} sudah dipakai kategori lain. Silakan ganti.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
            <button 
              type="submit" 
              disabled={isLoading || isDuplicate || !formData.urutan} 
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : null} Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- KOMPONEN KONFIRMASI ---
function ConfirmModal({ isOpen, onClose, onConfirm, title, description, isLoading, isDanger }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-3 rounded-full ${isDanger ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            {isDanger ? <Trash2 size={24} /> : <AlertTriangle size={24} />}
          </div>
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        </div>
        <p className="text-sm text-gray-600 mb-6">{description}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} disabled={isLoading} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Batal</button>
          <button onClick={onConfirm} disabled={isLoading} className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {isLoading ? 'Memproses...' : 'Ya, Lanjutkan'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- KOMPONEN UTAMA ---
export default function InformasiPelayananPage() {
  const [activeTab, setActiveTab] = useState<'layanan' | 'kategori' | 'trash'>('layanan');
  const [layanan, setLayanan] = useState<any[]>([]);
  const [kategori, setKategori] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isLayananModalOpen, setIsLayananModalOpen] = useState(false);
  const [editDataLayanan, setEditDataLayanan] = useState<any>(null);
  const [isKategoriModalOpen, setIsKategoriModalOpen] = useState(false);
  const [editDataKategori, setEditDataKategori] = useState<any>(null);
  const [isDokumenModalOpen, setIsDokumenModalOpen] = useState(false);
  const [selectedLayanan, setSelectedLayanan] = useState<any>(null);

  const [confirmData, setConfirmData] = useState<{ isOpen: boolean, id: string, type: 'delete' | 'restore' | 'force' | 'delete_kat' | null }>({ isOpen: false, id: '', type: null });
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const { user } = useAuthStore();
  const isSuperadmin = user?.role === 'superadmin';

  const fetchData = async (page = 1) => {
    try {
      setLoading(true);
      setCurrentPage(page);
      if (activeTab === 'kategori') {
        const dataKategori = await getAdminKategori();
        setKategori(dataKategori || []);
      } else {
        const params: any = { page };
        if (searchQuery) params.search = searchQuery;
        if (activeTab === 'trash') params.trashed = '1';

        const [resLayanan, dataKategori] = await Promise.all([
          getAdminLayanan(params), getAdminKategori()
        ]);
        setLayanan(resLayanan.data || []);
        setMeta(resLayanan.meta || null);
        setKategori(dataKategori || []);
      }
    } catch (error) {
      toast.error('Gagal memuat data dari server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(1); }, [activeTab]);

  const executeAction = async () => {
    if (!confirmData.id || !confirmData.type) return;
    setIsProcessing(true);
    try {
      if (confirmData.type === 'delete') {
        await deleteLayanan(confirmData.id);
        toast.success('Layanan dipindah ke Arsip Terhapus');
      } else if (confirmData.type === 'restore') {
        await restoreLayanan(confirmData.id);
        toast.success('Layanan berhasil dipulihkan');
      } else if (confirmData.type === 'force') {
        await forceDeleteLayanan(confirmData.id);
        toast.success('Layanan dihapus permanen');
      } else if (confirmData.type === 'delete_kat') {
        await deleteKategori(confirmData.id);
        toast.success('Kategori berhasil dihapus');
      }
      setConfirmData({ isOpen: false, id: '', type: null });
      fetchData(currentPage);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal melakukan aksi');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleVisibility = async (id: string, currentStatus: string) => {
    try {
      await toggleStatusLayanan(id);
      toast.success(currentStatus === 'published' ? 'Layanan dipindah ke Draft' : 'Layanan berhasil Diterbitkan');
      fetchData(currentPage);
    } catch (error) { toast.error('Gagal mengubah status'); }
  };

  const handleSaveLayanan = async (payload: any) => {
    try {
      if (editDataLayanan) {
        await updateLayanan(editDataLayanan.id, payload);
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

  const getConfirmText = () => {
    if (confirmData.type === 'force') return { title: 'Hapus Permanen?', desc: 'Data dan file fisik akan dihapus selamanya. Tindakan ini tidak dapat dibatalkan.', danger: true };
    if (confirmData.type === 'delete') return { title: 'Pindah ke Arsip?', desc: 'Layanan ini akan dipindahkan ke tab Arsip Terhapus.', danger: false };
    if (confirmData.type === 'restore') return { title: 'Pulihkan Layanan?', desc: 'Layanan ini akan dikembalikan ke daftar aktif.', danger: false };
    if (confirmData.type === 'delete_kat') return { title: 'Hapus Kategori?', desc: 'Kategori akan dihapus. Pastikan tidak ada layanan aktif di dalamnya.', danger: true };
    return { title: '', desc: '', danger: false };
  };
  const confirmConfig = getConfirmText();

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex border-b border-gray-200 w-full lg:w-auto">
          <button onClick={() => setActiveTab('layanan')} className={`flex items-center gap-2 pb-3 px-6 text-sm font-semibold border-b-2 ${activeTab === 'layanan' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <List size={16} /> Daftar Layanan
          </button>
          <button onClick={() => setActiveTab('kategori')} className={`flex items-center gap-2 pb-3 px-6 text-sm font-semibold border-b-2 ${activeTab === 'kategori' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Tag size={16} /> Kategori
          </button>
          <button onClick={() => setActiveTab('trash')} className={`flex items-center gap-2 pb-3 px-6 text-sm font-semibold border-b-2 ${activeTab === 'trash' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Archive size={16} /> Arsip Terhapus
          </button>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          {activeTab === 'layanan' && (
            <div className="relative flex-1 lg:w-64">
              <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
              <input type="text" placeholder="Cari layanan..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchData(1)} className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          )}
          {activeTab === 'layanan' && (
            <button onClick={() => { setEditDataLayanan(null); setIsLayananModalOpen(true); }} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition shrink-0">
              <Plus size={16} /> Tambah Layanan
            </button>
          )}
          {activeTab === 'kategori' && (
            <button onClick={() => { setEditDataKategori(null); setIsKategoriModalOpen(true); }} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition shrink-0">
              <Plus size={16} /> Tambah Kategori
            </button>
          )}
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            {(activeTab === 'layanan' || activeTab === 'trash') && (
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                <tr>
                  <th className="px-6 py-4">Layanan</th>
                  <th className="px-6 py-4">Kategori</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Dokumen</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
            )}
            {activeTab === 'kategori' && (
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                <tr>
                  <th className="px-6 py-4 w-16 text-center">No</th>
                  <th className="px-6 py-4">Nama Kategori</th>
                  <th className="px-6 py-4">Urutan</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
            )}
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Memuat data...</td></tr>
              ) : (activeTab === 'layanan' || activeTab === 'trash') ? (
                layanan.length > 0 ? (
                  layanan.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900 line-clamp-1">{item.judul}</p>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{item.deskripsi}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{item.kategori?.nama_kategori || '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {item.status === 'published' ? 'Diterbitkan' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => { setSelectedLayanan(item); setIsDokumenModalOpen(true); }} className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium">
                          <FileText size={14} /> {item.jumlah_dokumen || 0}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-3">
                          {activeTab === 'trash' ? (
                            <>
                              <button onClick={() => setConfirmData({ isOpen: true, id: item.id, type: 'restore' })} className="text-gray-500 hover:text-green-600" title="Pulihkan"><RotateCcw size={18} /></button>
                              {isSuperadmin && (
                                <button onClick={() => setConfirmData({ isOpen: true, id: item.id, type: 'force' })} className="text-red-500 hover:text-red-700" title="Hapus Permanen"><Trash2 size={18} /></button>
                              )}
                            </>
                          ) : (
                            <>
                              <button onClick={() => handleToggleVisibility(item.id, item.status)} className="text-gray-400 hover:text-gray-700">
                                {item.status === 'published' ? <Eye size={18} /> : <EyeOff size={18} />}
                              </button>
                              <button onClick={() => { setEditDataLayanan(item); setIsLayananModalOpen(true); }} className="text-gray-400 hover:text-blue-600">
                                <Pencil size={18} />
                              </button>
                              <button onClick={() => setConfirmData({ isOpen: true, id: item.id, type: 'delete' })} className="text-gray-400 hover:text-red-600">
                                <Trash2 size={18} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} className="text-center py-8 text-gray-500">Tidak ada data ditemukan.</td></tr>
                )
              ) : (
                kategori.length > 0 ? (
                  kategori.map((kat, idx) => (
                    <tr key={kat.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-6 py-4 text-center text-gray-500">{idx + 1}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{kat.nama_kategori}</td>
                      <td className="px-6 py-4 text-gray-600">{kat.urutan}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-3">
                          <button onClick={() => { setEditDataKategori(kat); setIsKategoriModalOpen(true); }} className="text-gray-400 hover:text-blue-600"><Pencil size={18} /></button>
                          <button onClick={() => setConfirmData({ isOpen: true, id: kat.id, type: 'delete_kat' })} className="text-gray-400 hover:text-red-600"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={4} className="text-center py-8 text-gray-500">Belum ada kategori.</td></tr>
                )
              )}
            </tbody>
          </table>
        </div>

        {activeTab !== 'kategori' && meta && meta.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
            <span className="text-sm text-gray-600">Halaman {meta.current_page} dari {meta.last_page}</span>
            <div className="flex gap-2">
              <button disabled={meta.current_page === 1} onClick={() => fetchData(meta.current_page - 1)} className="px-3 py-1 border rounded bg-white text-sm disabled:opacity-50 hover:bg-gray-100">Previous</button>
              <button disabled={meta.current_page === meta.last_page} onClick={() => fetchData(meta.current_page + 1)} className="px-3 py-1 border rounded bg-white text-sm disabled:opacity-50 hover:bg-gray-100">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      <LayananFormModal isOpen={isLayananModalOpen} onClose={() => setIsLayananModalOpen(false)} initialData={editDataLayanan} kategoriList={kategori} onSubmit={handleSaveLayanan} />
      <DokumenModal isOpen={isDokumenModalOpen} onClose={() => setIsDokumenModalOpen(false)} layananId={selectedLayanan?.id} layananJudul={selectedLayanan?.judul} />
      
      {/* 👇 KIRIM DATA KATEGORI KE MODAL UNTUK CEK DOBEL 👇 */}
      <KategoriFormModal 
        isOpen={isKategoriModalOpen} 
        onClose={() => setIsKategoriModalOpen(false)} 
        initialData={editDataKategori} 
        kategoriList={kategori}
        onSuccess={() => fetchData()} 
      />
      
      <ConfirmModal 
        isOpen={confirmData.isOpen} onClose={() => setConfirmData({ isOpen: false, id: '', type: null })} 
        onConfirm={executeAction} title={confirmConfig.title} description={confirmConfig.desc} isDanger={confirmConfig.danger} isLoading={isProcessing} 
      />
    </div>
  );
}