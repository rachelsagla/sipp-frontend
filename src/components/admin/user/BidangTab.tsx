// src/components/admin/user/BidangTab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/axios';
import BidangModal from './BidangModal';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function BidangTab({ onChange }: { onChange?: () => void }) {
  const [bidang, setBidang] = useState<any[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [deleteItem, setDeleteItem] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async () => {
    try {
      const res: any = await api.get('/admin/bidang');
      setBidang(res?.data?.data || res?.data || res || []);
    } catch (error) {
      console.error(error);
      showToast.error({ message: 'Gagal memuat data bidang' });
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/bidang/${deleteItem.id}`);
      showToast.success({ message: 'Bidang berhasil dihapus' });
      fetchData();
    } catch (error: any) {
      // Contoh pesan backend: "Bidang tidak bisa dihapus. Masih ada 2 operator di bidang ini."
      showToast.error({
        title: 'Gagal Menghapus',
        message: error?.response?.data?.message || 'Gagal menghapus bidang',
      });
    } finally {
      setIsDeleting(false);
      setDeleteItem(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">Bidang menentukan unit kerja tempat operator dan admin bertugas.</p>
        <Button
          variant="primary"
          onClick={() => { setEditData(null); setIsModalOpen(true); }}
        >
          <Plus size={16} /> Tambah Bidang
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold text-center w-16">No</th>
                <th className="p-4 font-semibold">Nama Bidang</th>
                <th className="p-4 font-semibold">Deskripsi</th>
                <th className="p-4 font-semibold text-center">Operator</th>
                <th className="p-4 font-semibold text-center">Admin</th>
                <th className="p-4 font-semibold text-center w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {isFetching ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">Memuat data...</td>
                </tr>
              ) : bidang.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">Belum ada bidang.</td>
                </tr>
              ) : (
                bidang.map((item: any, index: number) => (
                  <tr key={item?.id} className="hover:bg-gray-50">
                    <td className="p-4 text-center text-gray-500">{index + 1}</td>
                    <td className="p-4 font-medium text-gray-800">{item?.nama_bidang}</td>
                    <td className="p-4 text-gray-600">{item?.deskripsi || '-'}</td>
                    <td className="p-4 text-center text-gray-600">{item?.jumlah_operator ?? 0}</td>
                    <td className="p-4 text-center text-gray-600">{item?.jumlah_admin ?? 0}</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => { setEditData(item); setIsModalOpen(true); }}
                          className="p-1.5 text-primary-700 hover:bg-primary-50 rounded"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteItem(item)}
                          className="p-1.5 text-danger-600 hover:bg-danger-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <BidangModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchData}
        editData={editData}
      />

      {deleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card padding="none" className="rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <Trash2 size={40} className="text-danger-500 mx-auto mb-4" />
            <h3 className="text-base font-bold text-gray-900 mb-2">Hapus Bidang?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Bidang <span className="font-semibold text-gray-700">{deleteItem?.nama_bidang}</span> akan dihapus
              dan tidak dapat dikembalikan.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => setDeleteItem(null)}>Batal</Button>
              <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>Ya, Hapus</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
