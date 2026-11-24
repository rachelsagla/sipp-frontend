// src/components/admin/pengaduan/AdminPengaduanBaruPopup.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, AlertCircle, Send } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function AdminBacaPengaduanModal({ isOpen, pengaduan, onClose, onForward }: any) {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (isOpen && pengaduan) {
      setIsTimerActive(false);
      setCountdown(3);
      
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsTimerActive(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen, pengaduan]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card padding="none" className="rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">Baca Pengaduan — {pengaduan?.kode_tiket}</h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div>
              <p className="text-xs text-gray-500 mb-1">Kategori</p>
              <p className="font-semibold text-gray-900">{pengaduan?.kategori?.nama_kategori || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Bidang Tujuan</p>
              <p className="font-semibold text-gray-900">{pengaduan?.kategori?.bidang?.nama_bidang || 'Sesuai Kategori'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Tanggal Masuk</p>
              <p className="font-semibold text-gray-900">
                {pengaduan?.created_at ? new Date(pengaduan.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Isi Pengaduan Lengkap</p>
            <textarea
              disabled
              rows={4}
              value={pengaduan?.isi_pengaduan || ''}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-700 text-sm resize-none focus:outline-none"
            />
          </div>

          <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-warning-500 shrink-0 mt-0.5" size={20} />
            <p className="text-sm text-gray-800">
              Pengaduan ini berstatus <strong>Baru</strong> dan belum diteruskan ke operator. Setelah membaca, silakan <strong>Teruskan ke Operator</strong> atau tandai dibaca untuk ditangani nanti.
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500 flex items-center gap-2">
            {!isTimerActive ? (
              <> <span className="animate-pulse">●</span> Baca dengan saksama — tombol aktif dalam <strong>{countdown}s</strong></>
            ) : (
              <span className="text-success-600 font-medium">✓ Selesai dibaca</span>
            )}
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              disabled={!isTimerActive}
              onClick={onClose}
            >
              Tandai & Berikutnya
            </Button>
            <Button
              variant="primary"
              disabled={!isTimerActive}
              onClick={() => { onForward(pengaduan); onClose(); }}
            >
              <Send size={16} /> Teruskan ke Operator
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}