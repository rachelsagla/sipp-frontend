// src/components/admin/user/BidangModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/axios';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function BidangModal({ isOpen, onClose, onSuccess, editData }: any) {
  const [namaBidang, setNamaBidang] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setNamaBidang(editData.nama_bidang || '');
      setDeskripsi(editData.deskripsi || '');
    } else {
      setNamaBidang('');
      setDeskripsi('');
    }
  }, [editData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaBidang.trim()) {
      return showToast.warning({ message: 'Nama Bidang wajib diisi!' });
    }

    setIsLoading(true);
    try {
      const payload = { nama_bidang: namaBidang.trim(), deskripsi: deskripsi.trim() };

      if (editData) {
        await api.put(`/admin/bidang/${editData.id}`, payload);
        showToast.success({
          title: 'Berhasil Diperbarui',
          message: 'Bidang berhasil diperbarui!',
        });
      } else {
        await api.post('/admin/bidang', payload);
        showToast.success({
          title: 'Berhasil Ditambahkan',
          message: 'Bidang berhasil ditambahkan!',
        });
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      // Pesan dari backend: utamakan error validasi per-field, lalu message umum
      const errs = error?.response?.data?.errors;
      const pesanField = errs ? (Object.values(errs).flat()[0] as string | undefined) : undefined;
      showToast.error({
        title: 'Gagal Menyimpan',
        message: pesanField || error?.response?.data?.message || 'Terjadi kesalahan saat menyimpan.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card padding="none" className="rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">{editData ? 'Edit Bidang' : 'Tambah Bidang'}</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Bidang <span className="text-danger-500">*</span></label>
            <input
              type="text" value={namaBidang} onChange={e => setNamaBidang(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-700 focus:border-primary-700 focus:outline-none"
              placeholder="Contoh: Sekretariat"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea
              rows={3} value={deskripsi} onChange={e => setDeskripsi(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-primary-700 focus:border-primary-700 focus:outline-none"
              placeholder="Contoh: Menangani pengaduan lainnya"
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
