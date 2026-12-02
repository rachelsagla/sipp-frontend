// src/app/admin/portal-aplikasi/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, ExternalLink, AlertTriangle, Loader2 } from 'lucide-react';
import { getAdminPortal, createPortal, updatePortal, toggleStatusPortal, deletePortal } from '@/lib/api/portal';
import PortalFormModal from '@/components/admin/PortalFormModal';
import toast from 'react-hot-toast';

function ConfirmModal({ isOpen, onClose, onConfirm, title, description, isLoading }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-full bg-danger-50 text-danger-600">
            <AlertTriangle size={24} />
          </div>
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
        </div>
        <p className="text-sm text-gray-600 mb-6">{description}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} disabled={isLoading} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Batal</button>
          <button onClick={onConfirm} disabled={isLoading} className="px-4 py-2 text-sm font-medium text-white rounded-lg bg-danger-600 hover:bg-danger-700 flex items-center gap-2">
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : null}
            {isLoading ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPortalPage() {
  const [portal, setPortal] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getAdminPortal({ status: filterStatus, search });
      setPortal(data);
    } catch (error) {
      toast.error('Gagal memuat data portal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => { fetchData(); }, 500);
    return () => clearTimeout(handler);
  }, [filterStatus, search]);

  const handleToggle = async (id: string, currentStatus: boolean) => {
    try {
      await toggleStatusPortal(id);
      toast.success(currentStatus ? 'Aplikasi dinonaktifkan' : 'Aplikasi diaktifkan');
      fetchData();
    } catch (error) {
      toast.error('Gagal mengubah status');
    }
  };

  const handleDeleteClick = (item: any) => {
    setDeleteTarget(item);
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deletePortal(deleteTarget.id);
      toast.success('Aplikasi berhasil dihapus');
      setDeleteTarget(null);
      fetchData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal menghapus aplikasi');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (formData: FormData) => {
    try {
      if (editData) {
        await updatePortal(editData.id, formData);
        toast.success('Aplikasi berhasil diubah');
      } else {
        await createPortal(formData);
        toast.success('Aplikasi berhasil ditambahkan');
      }
      fetchData();
    } catch (error: any) {
      const pesanValidasi = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' ')
        : '';
      toast.error(pesanValidasi || error.response?.data?.message || 'Gagal menyimpan data');
      throw error;
    }
  };

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <button 
          onClick={() => { setEditData(null); setIsModalOpen(true); }} 
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
        >
          <Plus size={16} /> Tambah Aplikasi
        </button>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari nama aplikasi..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500" 
            />
          </div>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
          >
            <option value="">Semua Aplikasi</option>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
              <tr>
                <th className="px-6 py-4">Aplikasi</th>
                <th className="px-6 py-4">URL</th>
                <th className="px-6 py-4 text-center">Urutan</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">Memuat data...</td></tr>
              ) : portal.length > 0 ? (
                portal.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        {/*  TAMPILAN LOGO DISAMAKAN DENGAN PUBLIk */}
                        <div className="w-12 h-12 rounded-xl shrink-0 overflow-hidden flex items-center justify-center bg-primary-50 text-primary-700 font-bold text-xl shadow-sm border border-primary-100">
                          {item.logo ? (
                            <img 
                              src={item.logo} 
                              alt={item.nama} 
                              className="w-full h-full object-cover" 
                            />
                          ) : (
                            <span>{item.nama.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        {}

                        <div>
                          <p className="font-bold text-gray-900">{item.nama}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[200px]">{item.deskripsi_singkat}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline flex items-center gap-1">
                        Kunjungi <ExternalLink size={14} />
                      </a>
                    </td>
                    <td className="px-6 py-4 text-center font-medium">{item.urutan}</td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handleToggle(item.id, item.status === 1 || item.status === true)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${item.status === 1 || item.status === true ? 'bg-success-500' : 'bg-gray-300'}`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${item.status === 1 || item.status === true ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                    </td>
                    <td className="px-6 py-4 flex justify-end gap-3">
                      <button onClick={() => { setEditData(item); setIsModalOpen(true); }} className="text-gray-400 hover:text-primary-600" title="Edit">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDeleteClick(item)} className="text-gray-400 hover:text-danger-600" title="Hapus">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">Tidak ada aplikasi ditemukan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PortalFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editData}
        portalList={portal}
        onSubmit={handleSave}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={executeDelete}
        title="Hapus Aplikasi?"
        description={`Apakah Anda yakin ingin menghapus aplikasi "${deleteTarget?.nama}"? Tindakan ini tidak dapat dibatalkan.`}
        isLoading={isDeleting}
      />
    </div>
  );
}