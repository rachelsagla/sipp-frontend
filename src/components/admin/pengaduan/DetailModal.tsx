// src/components/admin/pengaduan/DetailModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Info, MessageSquare, ArrowRight, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/axios';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  pengaduanId: string | number | null;
  onForward: (item: any) => void;
  onNext?: () => void;
}

export default function DetailModal({ isOpen, onClose, pengaduanId, onForward, onNext }: Props) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(2);

  useEffect(() => {
    if (!isOpen || !pengaduanId) return;

    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/admin/pengaduan/${pengaduanId}`);
        setData(res?.data?.data || res?.data || null);
      } catch (error) {
        showToast.error({ message: 'Gagal memuat detail pengaduan.' });
        onClose();
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [isOpen, pengaduanId, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(2);
      return;
    }
    
    setCountdown(2);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, pengaduanId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <Card padding="none" className="rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            Baca Pengaduan — {data?.kode_tiket || '...'}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <Loader2 className="animate-spin mb-4" size={32} />
              <p>Memuat detail pengaduan...</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Kategori</p>
                  <p className="text-sm font-semibold text-gray-900">{data?.kategori?.nama_kategori || '-'}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Bidang Tujuan</p>
                  <p className="text-sm font-semibold text-gray-900">{data?.kategori?.bidang?.nama_bidang || data?.bidang?.nama_bidang || '-'}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Tanggal Masuk</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {data?.created_at ? new Date(data.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Isi Pengaduan Lengkap</p>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm text-gray-800 whitespace-pre-wrap">
                  {data?.isi_pengaduan || '-'}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <MessageSquare size={16} /> Percakapan ({data?.thread?.length || 0})
                  </p>
                </div>
                {(!data?.thread || data.thread.length === 0) ? (
                  <div className="bg-gray-50 border border-gray-100 border-dashed rounded-xl p-6 text-center text-sm text-gray-400">
                    Belum ada balasan.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.thread.map((chat: any, idx: number) => (
                      <div key={idx} className="bg-white border border-gray-200 rounded-xl p-3 text-sm">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-semibold text-gray-800">{chat?.penulis_nama || 'Anonim'}</span>
                          <span className="text-xs text-gray-400">{new Date(chat?.created_at).toLocaleString('id-ID')}</span>
                        </div>
                        <p className="text-gray-600">{chat?.isi_balasan}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {data?.status === 'baru' && (
                <div className="bg-warning-50 border border-warning-200 rounded-xl p-4 flex items-start gap-3">
                  <Info className="text-warning-500 shrink-0 mt-0.5" size={20} />
                  <p className="text-sm text-gray-800">
                    Pengaduan ini berstatus <strong>Baru</strong> dan belum diteruskan ke operator. Setelah membaca, silakan <strong>Teruskan ke Operator</strong> atau tandai dibaca untuk ditangani nanti.
                  </p>
                </div>
              )}

              {data?.is_auto_closed && (
                <div className="bg-warning-50 border border-warning-200 rounded-xl p-4 flex items-start gap-3">
                  <Info className="text-warning-500 shrink-0 mt-0.5" size={20} />
                  <p className="text-sm text-gray-800">
                    <strong>Ditutup Otomatis</strong> — {data.close_type === 'auto_baru' ? 'tidak diteruskan ke operator' : 'pengadu tidak konfirmasi'}
                    {data.diselesaikan_pada && ` pada ${new Date(data.diselesaikan_pada).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`}.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2 text-sm font-medium">
            {countdown > 0 ? (
              <>
                <Clock size={18} className="text-gray-500" />
                <span className="text-gray-500">Baca dengan saksama — tombol aktif dalam <strong>{countdown}s</strong></span>
              </>
            ) : (
              <>
                <CheckCircle2 size={18} className="text-success-600" />
                <span className="text-success-600">Anda sudah membaca pengaduan ini</span>
              </>
            )}
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={onNext ? onNext : onClose}
              disabled={countdown > 0}
              className="flex-1 sm:flex-none"
            >
              Tandai & Berikutnya
            </Button>
            {data?.status === 'baru' && (
              <Button
                variant="primary"
                onClick={() => onForward(data)}
                disabled={countdown > 0}
                className="flex-1 sm:flex-none"
              >
                Teruskan ke Operator <ArrowRight size={16} />
              </Button>
            )}
          </div>
        </div>

      </Card>
    </div>
  );
}