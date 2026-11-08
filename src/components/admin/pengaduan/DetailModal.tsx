'use client';

import { useState, useEffect } from 'react';
import { X, Info, MessageSquare, ArrowRight, Loader2, CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/axios';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  pengaduanId: string | number | null;
  onForward: (item: any) => void;
  onNext?: () => void; // <-- Prop Baru untuk Next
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
        toast.error('Gagal memuat detail pengaduan.');
        onClose();
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [isOpen, pengaduanId, onClose]);

  // Timer 2 detik (Akan otomatis reset jika ID pengaduan berubah)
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
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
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
                <div className="bg-[#fff9e6] border border-[#ffe58f] rounded-xl p-4 flex items-start gap-3">
                  <Info className="text-[#faad14] shrink-0 mt-0.5" size={20} />
                  <p className="text-sm text-gray-800">
                    Pengaduan ini berstatus <strong>Baru</strong> dan belum diteruskan ke operator. Setelah membaca, silakan <strong>Teruskan ke Operator</strong> atau tandai dibaca untuk ditangani nanti.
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
                <CheckCircle2 size={18} className="text-green-600" />
                <span className="text-green-600">Anda sudah membaca pengaduan ini</span>
              </>
            )}
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <button 
              onClick={onNext ? onNext : onClose} // <-- Jika ada onNext, jalankan onNext
              disabled={countdown > 0}
              className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Tandai & Berikutnya
            </button>
            {data?.status === 'baru' && (
              <button 
                onClick={() => onForward(data)}
                disabled={countdown > 0}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#1d4ed8] text-white rounded-lg text-sm font-medium hover:bg-[#1e40af] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Teruskan ke Operator <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}