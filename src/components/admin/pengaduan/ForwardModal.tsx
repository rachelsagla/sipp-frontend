'use client';

import { useState, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { getOperatorByKategori, forwardPengaduanAdmin } from '@/lib/api/pengaduan';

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
      // Reset state setiap kali modal dibuka
      setOperators([]);
      setSelectedOperator('');

      try {
        const kategoriId = pengaduan?.kategori_id || pengaduan?.kategori?.id;
        if (!kategoriId) return;

        const res = await getOperatorByKategori(kategoriId);
        
        // 👇 KODE SUPER AMAN: Menangani berbagai format response backend 👇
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
        toast.error('Gagal memuat daftar operator.');
      }
    };
    if (isOpen) fetchOperators();
  }, [isOpen, pengaduan]);

  const handleForward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOperator) return toast.error('Pilih operator terlebih dahulu.');

    setIsLoading(true);
    try {
      await forwardPengaduanAdmin(pengaduan.id, selectedOperator);
      toast.success('Pengaduan berhasil diteruskan ke operator!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal meneruskan pengaduan.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Teruskan Pengaduan</h3>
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
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] text-sm"
            >
              <option value="">-- Pilih Operator --</option>
              {operators?.map((op: any) => (
                <option key={op?.id} value={op?.id}>{op?.name} ({op?.email})</option>
              ))}
            </select>
            
            {/* Info jika kosong */}
            {operators?.length === 0 && (
              <p className="text-xs text-red-500 mt-2 bg-red-50 p-2 rounded">
                Tidak ada operator untuk kategori ini. Pastikan backend mengembalikan data yang benar.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm">
              Batal
            </button>
            <button 
              type="submit" 
              disabled={isLoading || operators?.length === 0}
              className="px-4 py-2 bg-[#1d4ed8] text-white rounded-lg font-medium hover:bg-[#1e40af] transition-colors disabled:opacity-70 flex items-center gap-2 text-sm"
            >
              <Send size={16} /> {isLoading ? 'Memproses...' : 'Teruskan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}