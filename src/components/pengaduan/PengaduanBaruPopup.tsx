'use client';

import { useState, useEffect } from 'react';
import { Bell, X, Eye } from 'lucide-react';
import api from '@/lib/axios';

interface Props {
  role: 'admin' | 'superadmin' | 'operator';
  onBukaDetail: (item: any, queue: any[]) => void;
}

export default function PengaduanBaruPopup({ role, onBukaDetail }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [dataBaru, setDataBaru] = useState<any[]>([]);

  useEffect(() => {
    const fetchPengaduanBaru = async () => {
      try {
        // Tentukan endpoint dan status berdasarkan role
        const isOperator = role === 'operator';
        const endpoint = isOperator ? '/operator/pengaduan' : '/admin/pengaduan';
        const targetStatus = isOperator ? 'baru_diteruskan' : 'baru';

        const res = await api.get(endpoint);
        const result = res?.data?.data || res?.data || [];
        
        // Filter data yang statusnya sesuai
        const filteredData = result.filter((item: any) => item?.status === targetStatus);
        
        if (filteredData.length > 0) {
          setDataBaru(filteredData);
          setIsOpen(true);
        }
      } catch (error) {
        console.error('Gagal memuat notifikasi pengaduan baru:', error);
      }
    };

    if (role) fetchPengaduanBaru();
  }, [role]);

  if (!isOpen || dataBaru.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Biru */}
        <div className="bg-[#1d4ed8] p-6 text-white relative">
          <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors">
            <X size={24} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center shrink-0">
              <Bell size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Ada {dataBaru.length} Pengaduan Baru!</h2>
              <p className="text-blue-100 text-sm mt-1">
                {role === 'operator' 
                  ? 'Pengaduan baru diteruskan ke bidang Anda. Mohon segera ditindaklanjuti.' 
                  : 'Pengaduan baru masuk. Mohon segera ditindaklanjuti.'}
              </p>
            </div>
          </div>
        </div>

        {/* List Pengaduan */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 bg-gray-50">
          {dataBaru.map((item: any) => (
            <div key={item?.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div>
                <span className="inline-block px-2.5 py-1 bg-blue-50 text-[#1d4ed8] text-xs font-semibold rounded-md mb-2">
                  {item?.kategori?.nama_kategori || item?.nama_kategori || 'Tanpa Kategori'}
                </span>
                <h3 className="font-mono font-bold text-gray-900 text-lg">{item?.kode_tiket || '-'}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Masuk: {item?.created_at ? new Date(item.created_at).toLocaleString('id-ID') : '-'}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onBukaDetail(item, dataBaru); // Kirim antrean (queue)
                }}
                className="shrink-0 flex items-center justify-center gap-2 px-4 py-2 bg-[#1d4ed8] text-white rounded-lg text-sm font-medium hover:bg-[#1e40af] transition-colors"
              >
                <Eye size={16} /> Buka & Baca
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 text-center bg-white">
          <button onClick={() => setIsOpen(false)} className="text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors">
            Tutup & Lihat Nanti
          </button>
        </div>

      </div>
    </div>
  );
}