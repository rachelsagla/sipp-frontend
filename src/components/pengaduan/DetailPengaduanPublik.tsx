'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Send, CheckCircle2, XCircle, User, Shield, 
  MessageSquare, Clock, Tag, Calendar 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { balasPengaduanPublik, beriFeedbackPublik } from '@/lib/api/pengaduan';

interface Props {
  data: any;
  onRefresh: () => void;
  onReset: () => void;
}

export default function DetailPengaduanPublik({ data, onRefresh, onReset }: Props) {
  const [balasan, setBalasan] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [isTidakPuasModal, setIsTidakPuasModal] = useState(false);
  const [alasan, setAlasan] = useState('');

  const handleBalas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balasan.trim()) return toast.error('Balasan tidak boleh kosong.');
    setIsLoading(true);
    try {
      await balasPengaduanPublik(data?.kode_tiket, balasan);
      toast.success('Balasan terkirim!');
      setBalasan('');
      onRefresh(); // Memanggil ulang API untuk update chat
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mengirim balasan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (status_kepuasan: 'puas' | 'tidak_puas', alasan_tidak_puas?: string) => {
    try {
      await beriFeedbackPublik(data?.kode_tiket, { status_kepuasan, alasan_tidak_puas });
      toast.success(`Terima kasih atas feedback Anda!`);
      setIsTidakPuasModal(false);
      setAlasan('');
      onRefresh(); // Memanggil ulang API setelah feedback
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mengirim feedback.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'baru': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'diproses': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'menunggu_konfirmasi': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'selesai': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusDesc = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'baru': return 'Pengaduan diterima dan menunggu diteruskan ke bidang terkait.';
      case 'diproses': return 'Pengaduan sedang ditangani oleh operator bidang terkait.';
      case 'menunggu_konfirmasi': return 'Operator telah menyelesaikan tanggapan, menunggu konfirmasi Anda.';
      case 'selesai': return 'Pengaduan telah selesai diproses dan ditutup.';
      default: return 'Status pengaduan Anda.';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. STATUS SAAT INI (Persis Prototype) */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-start gap-4">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-gray-200 shrink-0">
          <Clock className="text-gray-500" size={24} />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status Saat Ini</p>
          <h3 className="text-xl font-bold text-gray-900 capitalize">
            {data?.status?.replace('_', ' ') || 'Baru'}
          </h3>
          <p className="text-sm text-gray-600 mt-1">{getStatusDesc(data?.status)}</p>
        </div>
      </div>

      {/* 2. KOTAK DETAIL (Persis Prototype) */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Kode Tiket</p>
            <h4 className="text-lg font-mono font-bold text-[#1d4ed8]">{data?.kode_tiket || '-'}</h4>
          </div>
          <span className={`px-3 py-1 border rounded-full text-xs font-semibold capitalize ${getStatusColor(data?.status)}`}>
            {data?.status?.replace('_', ' ') || 'Baru'}
          </span>
        </div>

        <div className="h-px bg-gray-100 mb-4"></div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-50 rounded-lg border border-gray-100 text-gray-400">
              <Tag size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Kategori</p>
              <p className="text-sm font-semibold text-gray-800">{data?.kategori?.nama_kategori || 'Lainnya'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-50 rounded-lg border border-gray-100 text-gray-400">
              <Calendar size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Tanggal Dikirim</p>
              <p className="text-sm font-semibold text-gray-800">
                {data?.created_at ? new Date(data.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-500 mb-2">Isi Pengaduan</p>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap">
            {data?.isi_pengaduan || '-'}
          </div>
        </div>
      </div>

      {/* 3. PERCAKAPAN (Persis Prototype) */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare size={18} className="text-gray-500" /> Percakapan ({data?.thread?.length || 0})
        </h4>

        {(!data?.thread || data.thread.length === 0) ? (
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-10 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
            <Clock size={32} className="mb-2" />
            <p className="text-sm font-medium">Belum ada percakapan.</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {data?.thread?.map((chat: any, index: number) => {
              const isOperator = chat?.penulis_tipe === 'operator';
              return (
                <div key={index} className={`flex ${isOperator ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-4 ${isOperator ? 'bg-[#1d4ed8] text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                    <div className="flex items-center gap-2 mb-1 opacity-80">
                      {isOperator ? <Shield size={14} /> : <User size={14} />}
                      <span className="text-xs font-semibold">{chat?.penulis_nama || (isOperator ? 'Operator' : 'Anda')}</span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{chat?.isi_balasan}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data?.status !== 'selesai' && (
          <form onSubmit={handleBalas} className="mt-6 border-t border-gray-100 pt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Balas Operator</label>
            <div className="flex gap-3">
              <textarea
                rows={2} value={balasan} onChange={(e) => setBalasan(e.target.value)}
                placeholder="Tulis balasan Anda di sini..."
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] text-sm resize-none"
              />
              <button type="submit" disabled={isLoading} className="px-6 bg-[#1d4ed8] text-white rounded-lg font-medium hover:bg-[#1e40af] disabled:opacity-70 flex items-center justify-center">
                <Send size={18} />
              </button>
            </div>
          </form>
        )}

        {data?.status === 'menunggu_konfirmasi' && !data?.status_kepuasan && (
          <div className="mt-6 bg-blue-50 border border-blue-100 p-4 rounded-xl text-center">
            <p className="text-sm font-semibold text-blue-900 mb-3">Apakah pengaduan ini sudah diselesaikan dengan baik?</p>
            <div className="flex justify-center gap-4">
              <button onClick={() => handleFeedback('puas')} className="flex items-center gap-2 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium text-sm transition-colors">
                <CheckCircle2 size={16} /> Puas
              </button>
              <button onClick={() => setIsTidakPuasModal(true)} className="flex items-center gap-2 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium text-sm transition-colors">
                <XCircle size={16} /> Tidak Puas
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tombol Bawah (Persis Prototype) */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-4">
        <button onClick={onReset} className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors w-full sm:w-auto">
          Cek Kode Lain
        </button>
        <Link href="/pengaduan/buat" className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors w-full sm:w-auto text-center">
          Buat Pengaduan Baru
        </Link>
      </div>

      {/* Modal Alasan Tidak Puas */}
      {isTidakPuasModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Alasan Tidak Puas</h3>
            <p className="text-xs text-gray-500 mb-4">Mohon berikan alasan agar layanan kami bisa lebih baik.</p>
            <textarea
              rows={3} value={alasan} onChange={(e) => setAlasan(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 mb-4"
              placeholder="Contoh: Masih kurang lengkap..."
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setIsTidakPuasModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={() => handleFeedback('tidak_puas', alasan)} className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600">Kirim Feedback</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}