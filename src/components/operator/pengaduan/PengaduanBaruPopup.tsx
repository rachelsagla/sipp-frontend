'use client';

import { Bell, X } from 'lucide-react';

export default function PengaduanBaruPopup({ isOpen, dataBaru, onClose, onBukaDetail }: any) {
  if (!isOpen || dataBaru.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="bg-[#1d4ed8] p-6 text-white flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Bell size={24} className="animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Ada {dataBaru.length} Pengaduan Baru!</h2>
              <p className="text-blue-100 text-sm mt-1">Pengaduan baru diteruskan ke bidang Anda. Mohon segera ditindaklanjuti.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white p-1"><X size={24} /></button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {dataBaru.map((item: any) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50">
              <div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md mb-2 inline-block">
                  {item.kategori?.nama_kategori || 'Kategori'}
                </span>
                <h3 className="font-mono font-bold text-gray-900 text-lg">{item.kode_tiket}</h3>
                <p className="text-xs text-gray-500 mt-1">Masuk: {new Date(item.created_at).toLocaleString('id-ID')}</p>
              </div>
              <button onClick={() => onBukaDetail(item)} className="w-full sm:w-auto px-6 py-2.5 bg-[#1d4ed8] text-white text-sm font-semibold rounded-lg hover:bg-[#1e40af]">
                Buka & Baca
              </button>
            </div>
          ))}
        </div>
        <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 font-medium">Tutup & Lihat Nanti</button>
        </div>
      </div>
    </div>
  );
}