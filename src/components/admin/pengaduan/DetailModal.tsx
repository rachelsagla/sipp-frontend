'use client';

import { useState, useEffect } from 'react';
import { X, User, Shield, Paperclip } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDetailPengaduanAdmin } from '@/lib/api/pengaduan';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  pengaduanId: string;
}

export default function DetailModal({ isOpen, onClose, pengaduanId }: Props) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await getDetailPengaduanAdmin(pengaduanId);
        setData(res?.data || res);
      } catch (error) {
        toast.error('Gagal memuat detail pengaduan.');
        onClose();
      } finally {
        setIsLoading(false);
      }
    };
    if (isOpen && pengaduanId) fetchDetail();
  }, [isOpen, pengaduanId, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h3 className="text-xl font-bold text-gray-900">Detail Pengaduan</h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <p className="text-center text-gray-500">Memuat...</p>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <span className="text-xs text-gray-500">Kode Tiket</span>
                  <p className="font-mono font-bold text-[#1d4ed8]">{data?.kode_tiket}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Kategori</span>
                  <p className="font-medium text-gray-800">{data?.kategori?.nama_kategori || '-'}</p>
                </div>
              </div>

              <div>
                <span className="text-xs text-gray-500 block mb-1">Isi Pengaduan:</span>
                <div className="p-4 bg-white border border-gray-200 rounded-xl text-gray-700 text-sm whitespace-pre-wrap">
                  {data?.isi_pengaduan}
                </div>
              </div>

              {data?.lampiran && (
                <div className="flex items-center gap-2 text-sm text-[#1d4ed8]">
                  <Paperclip size={16} />
                  <a href={data.lampiran} target="_blank" rel="noreferrer" className="hover:underline">Lihat Lampiran</a>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Thread Percakapan (Read-Only)</h4>
                <div className="space-y-4">
                  {data?.thread?.map((chat: any, i: number) => {
                    const isOperator = chat?.penulis_tipe === 'operator';
                    return (
                      <div key={i} className={`flex ${isOperator ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-xl text-sm ${isOperator ? 'bg-[#1d4ed8] text-white' : 'bg-gray-100 text-gray-800'}`}>
                          <div className="flex items-center gap-1 mb-1 opacity-80 text-xs">
                            {isOperator ? <Shield size={12} /> : <User size={12} />}
                            <span>{chat?.penulis_nama || (isOperator ? 'Operator' : 'Pengadu')}</span>
                          </div>
                          <p>{chat?.isi_balasan}</p>
                        </div>
                      </div>
                    );
                  })}
                  {(!data?.thread || data?.thread?.length === 0) && (
                    <p className="text-sm text-gray-500 text-center">Belum ada balasan.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}