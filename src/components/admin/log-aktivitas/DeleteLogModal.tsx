// src/components/admin/log-aktivitas/DeleteLogModal.tsx
'use client';

import { useState } from 'react';
import { X, Trash2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { deleteLog } from '@/lib/api/log-aktivitas';

export default function DeleteLogModal({ isOpen, onClose, logId, onSuccess }: any) {
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.length < 5) return toast.error('Alasan minimal 5 karakter');
    if (reason.length > 500) return toast.error('Alasan maksimal 500 karakter');
    
    setIsLoading(true);
    try {
      await deleteLog(logId, reason);
      toast.success('Log berhasil dihapus ke Arsip');
      setReason('');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal menghapus log');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Trash2 className="text-danger-500" size={20} /> Hapus Log
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
        </div>
        
        <div className="bg-danger-50 text-danger-700 p-3 rounded-lg text-sm mb-4 flex items-start gap-2">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p>Log ini akan dipindahkan ke Arsip (Soft Delete). Data tidak hilang permanen.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-gray-700 mb-1">Alasan Penghapusan <span className="text-danger-500">*</span></label>
          <textarea
            rows={3} value={reason} onChange={e => setReason(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-danger-500 mb-4"
            placeholder="Contoh: Menghapus log testing agar dashboard bersih"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-danger-600 text-white rounded-lg text-sm font-medium hover:bg-danger-700 disabled:opacity-50">
              {isLoading ? 'Memproses...' : 'Hapus ke Arsip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}