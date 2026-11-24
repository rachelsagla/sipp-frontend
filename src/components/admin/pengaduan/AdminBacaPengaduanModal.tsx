// src/components/admin/pengaduan/AdminBacaPengaduanModal.tsx
'use client';

import { AlertCircle, Eye, MessageSquare } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

export default function AdminPengaduanBaruPopup({ isOpen, dataBaru, onClose, onBaca }: any) {
  if (!isOpen || dataBaru.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card padding="none" className="rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">{dataBaru.length} Pengaduan Baru</h3>
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Banner Kuning */}
          <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-warning-500 shrink-0 mt-0.5" size={20} />
            <p className="text-sm text-gray-800">
              Ada <strong>{dataBaru.length} pengaduan baru</strong> yang perlu diperiksa. Baca dulu sebelum diteruskan ke operator.
            </p>
          </div>

          {/* List Pengaduan */}
          {dataBaru.map((item: any) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare size={16} className="text-primary-700" />
                  <span className="font-mono font-bold text-gray-900">{item.kode_tiket}</span>
                  <Badge variant="primary">
                    {item.kategori?.nama_kategori || 'Kategori'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 line-clamp-1 mb-2">{item.isi_pengaduan}</p>
                <p className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onBaca(item)}
                className="w-full sm:w-auto"
              >
                <Eye size={16} /> Buka & Baca
              </Button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 font-medium">
            Baca setiap pengaduan sebelum melanjutkan.
          </button>
        </div>
      </Card>
    </div>
  );
}