// src/components/admin/pengaduan/ForwardModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { showToast } from '@/lib/toast';
import { getOperatorByKategori, forwardPengaduanAdmin } from '@/lib/api/pengaduan';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  pengaduan: any;
  onSuccess: () => void;
}

export default function ForwardModal({ isOpen, onClose, pengaduan, onSuccess }: Props) {
  const [operators, setOperators] = useState<any[]>([]);
  const [selectedOperator, setSelectedOperator] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchOperators = async () => {
      setOperators([]);
      setSelectedOperator('');

      try {
        const kategoriId = pengaduan?.kategori_id || pengaduan?.kategori?.id;
        if (!kategoriId) return;

        const res = await getOperatorByKategori(kategoriId);
        
        let operatorArray = [];
        if (Array.isArray(res)) {
          operatorArray = res;
        } else if (Array.isArray(res?.data)) {
          operatorArray = res.data;
        } else if (Array.isArray(res?.data?.data)) {
          operatorArray = res.data.data;
        }
        
        setOperators(operatorArray);
      } catch (error) {
        showToast.error({ message: 'Gagal memuat daftar operator.' });
      }
    };
    if (isOpen) fetchOperators();
  }, [isOpen, pengaduan]);

  const handleForward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOperator) return showToast.warning({ message: 'Pilih operator terlebih dahulu.' });

    setIsLoading(true);
    try {
      await forwardPengaduanAdmin(pengaduan.id, selectedOperator);
      showToast.success({ 
        title: 'Berhasil Diteruskan',
        message: 'Pengaduan berhasil diteruskan ke operator!' 
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      showToast.error({ 
        title: 'Gagal Meneruskan',
        message: error?.response?.data?.message || 'Gagal meneruskan pengaduan.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card padding="none" className="rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900">Teruskan Pengaduan</h3>
            <p className="text-xs text-gray-500 mt-1">Kode: {pengaduan?.kode_tiket}</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleForward} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Operator Bidang</label>
            <select
              value={selectedOperator}
              onChange={(e) => setSelectedOperator(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-700 focus:border-primary-700 text-sm focus:outline-none"
            >
              <option value="">-- Pilih Operator --</option>
              {operators?.map((op: any) => (
                <option key={op?.id} value={op?.id}>{op?.name} ({op?.email})</option>
              ))}
            </select>
            
            {operators?.length === 0 && (
              <p className="text-xs text-danger-500 mt-2 bg-danger-50 p-2 rounded">
                Tidak ada operator untuk kategori ini. Pastikan backend mengembalikan data yang benar.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={isLoading || operators?.length === 0}
            >
              {!isLoading && <Send size={16} />} Teruskan
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}