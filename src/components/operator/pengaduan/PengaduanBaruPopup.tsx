// src\components\operator\pengaduan\PengaduanBaruPopup.tsx
'use client';

import { Bell, X } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

export default function PengaduanBaruPopup({ isOpen, dataBaru, onClose, onBukaDetail }: any) {
  if (!isOpen || dataBaru.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <Card padding="none" className="rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="bg-primary-700 p-6 text-white flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Bell size={24} className="animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Ada {dataBaru.length} Pengaduan Baru!</h2>
              <p className="text-primary-100 text-sm mt-1">Pengaduan baru diteruskan ke bidang Anda. Mohon segera ditindaklanjuti.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white p-1"><X size={24} /></button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {dataBaru.map((item: any) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50">
              <div>
                <Badge variant="primary" className="mb-2">
                  {item.kategori?.nama_kategori || 'Kategori'}
                </Badge>
                <h3 className="font-mono font-bold text-gray-900 text-lg">{item.kode_tiket}</h3>
                <p className="text-xs text-gray-500 mt-1">Masuk: {new Date(item.created_at).toLocaleString('id-ID')}</p>
              </div>
              <Button variant="primary" onClick={() => onBukaDetail(item)} className="w-full sm:w-auto">
                Buka & Baca
              </Button>
            </div>
          ))}
        </div>
        <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 font-medium">Tutup & Lihat Nanti</button>
        </div>
      </Card>
    </div>
  );
}