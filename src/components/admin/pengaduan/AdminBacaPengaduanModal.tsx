'use client';

import { AlertCircle, Eye, MessageSquare } from 'lucide-react';

export default function AdminPengaduanBaruPopup({ isOpen, dataBaru, onClose, onBaca }: any) {
  if (!isOpen || dataBaru.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-xl font-bold text-gray-900">{dataBaru.length} Pengaduan Baru</h3>
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Banner Kuning */}
          <div className="bg-[#fff9e6] border border-[#ffe58f] rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-[#faad14] shrink-0 mt-0.5" size={20} />
            <p className="text-sm text-gray-800">
              Ada <strong>{dataBaru.length} pengaduan baru</strong> yang perlu diperiksa. Baca dulu sebelum diteruskan ke operator.
            </p>
          </div>

          {/* List Pengaduan */}
          {dataBaru.map((item: any) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare size={16} className="text-blue-600" />
                  <span className="font-mono font-bold text-gray-900">{item.kode_tiket}</span>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-md">
                    {item.kategori?.nama_kategori || 'Kategori'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-1 mb-2">{item.isi_pengaduan}</p>
                <p className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
              <button 
                onClick={() => onBaca(item)}
                className="w-full sm:w-auto px-5 py-2 bg-[#0088cc] text-white text-sm font-semibold rounded-lg hover:bg-[#0077b3] flex items-center justify-center gap-2"
              >
                <Eye size={16} /> Buka & Baca
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 font-medium">
            Baca setiap pengaduan sebelum melanjutkan.
          </button>
        </div>
      </div>
    </div>
  );
}