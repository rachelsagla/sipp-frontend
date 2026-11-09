'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Send, CheckCircle2, XCircle, User, Shield, 
  MessageSquare, Clock, Tag, Calendar, Paperclip,
  RotateCcw, AlertCircle, FileText, X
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
  
  const [isEditingFeedback, setIsEditingFeedback] = useState(false);
  const [selectedKepuasan, setSelectedKepuasan] = useState<'puas' | 'tidak_puas' | null>(null);
  const [alasan, setAlasan] = useState('');

  // STATE UNTUK LIGHTBOX PREVIEW GAMBAR
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const hasFeedback = data?.status_kepuasan === 'puas' || data?.status_kepuasan === 'tidak_puas';
  const fileUrl = data?.lampiran_url || data?.lampiran || '';
  const isImage = fileUrl.toLowerCase().match(/\.(jpeg|jpg|gif|png|webp)$/i);

  useEffect(() => {
    if (hasFeedback && !isEditingFeedback) {
      setSelectedKepuasan(data?.status_kepuasan);
      setAlasan(data?.alasan_tidak_puas || '');
    }
  }, [hasFeedback, data, isEditingFeedback]);

  const handleBalas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balasan.trim()) return toast.error('Balasan tidak boleh kosong.');
    setIsLoading(true);
    try {
      await balasPengaduanPublik(data?.kode_tiket, balasan);
      toast.success('Balasan terkirim!');
      setBalasan('');
      onRefresh(); 
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mengirim balasan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKirimFeedback = async () => {
    if (!selectedKepuasan) return toast.error('Pilih Puas atau Tidak Puas terlebih dahulu.');
    if (selectedKepuasan === 'tidak_puas' && !alasan.trim()) {
      return toast.error('Mohon isi alasan mengapa Anda tidak puas.');
    }

    setIsLoading(true);
    try {
      await beriFeedbackPublik(data?.kode_tiket, { 
        status_kepuasan: selectedKepuasan, 
        alasan_tidak_puas: selectedKepuasan === 'tidak_puas' ? alasan : undefined 
      });
      toast.success('Terima kasih atas feedback Anda!');
      setIsEditingFeedback(false);
      onRefresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mengirim feedback.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBukaEdit = () => {
    setSelectedKepuasan(data?.status_kepuasan || null);
    setAlasan(data?.alasan_tidak_puas || '');
    setIsEditingFeedback(true);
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

  const getSisaHari = () => {
    const tanggal = data?.menunggu_konfirmasi_sejak || data?.created_at;
    if (!tanggal) return '5 hari';
    const deadline = new Date(tanggal).getTime() + (5 * 24 * 60 * 60 * 1000);
    const diff = deadline - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} hari` : 'Hari ini';
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      
      <div className={`w-full rounded-2xl border p-6 flex items-start gap-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] ${
        data?.status === 'menunggu_konfirmasi' ? 'bg-[#fff9e6] border-[#ffe58f]' : 'bg-white border-gray-100'
      }`}>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
          data?.status === 'menunggu_konfirmasi' ? 'bg-white border-[#ffe58f] text-[#faad14]' : 'bg-blue-50 border-blue-100 text-[#1d4ed8]'
        }`}>
          <Clock size={28} />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status Saat Ini</p>
          <h3 className={`text-xl font-bold capitalize ${data?.status === 'menunggu_konfirmasi' ? 'text-[#ad6800]' : 'text-gray-900'}`}>
            {data?.status === 'menunggu_konfirmasi' ? 'Menunggu Konfirmasi Anda' : data?.status?.replace('_', ' ') || 'Baru'}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {data?.status === 'menunggu_konfirmasi' 
              ? 'Operator sudah menyelesaikan penanganan. Mohon beri feedback Anda.' 
              : 'Status pengaduan Anda saat ini.'}
          </p>
        </div>
      </div>

      {data?.status === 'menunggu_konfirmasi' && (
        <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col md:flex-row">
          <div className="flex-1 p-6 sm:p-8">
            <p className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2 mb-4">
              <Clock size={16} className="text-[#faad14]" /> KONFIRMASI KEPUASAN
            </p>
            
            {hasFeedback && !isEditingFeedback ? (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Terima kasih atas feedback Anda</h3>
                <p className="text-sm text-gray-600 mb-4">Anda masih bisa mengubah feedback sebelum pengaduan benar-benar selesai.</p>
                <div className={`p-4 rounded-xl border ${
                  data?.status_kepuasan === 'puas' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <p className={`text-sm font-bold flex items-center gap-2 ${
                    data?.status_kepuasan === 'puas' ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {data?.status_kepuasan === 'puas' ? <CheckCircle2 size={18} /> : <XCircle size={18} />} 
                    Anda memilih: {data?.status_kepuasan === 'puas' ? 'PUAS' : 'TIDAK PUAS'}
                  </p>
                  {data?.status_kepuasan === 'tidak_puas' && data?.alasan_tidak_puas && (
                    <p className="text-xs text-red-600 mt-2 italic">"{data.alasan_tidak_puas}"</p>
                  )}
                  {data?.kepuasan_diisi_pada && (
                    <p className="text-[10px] text-gray-500 mt-2">
                      Diisi: {new Date(data.kepuasan_diisi_pada).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Apakah Anda puas dengan penanganan ini?</h3>
                <p className="text-sm text-gray-600 mb-4">Feedback Anda membantu kami meningkatkan kualitas pelayanan.</p>
                
                <div className="bg-[#fff9e6] rounded-lg p-3 inline-flex items-center gap-2 text-sm text-[#faad14] mb-6">
                  <Clock size={16} /> Sisa waktu: <strong>{getSisaHari()}</strong> sebelum otomatis selesai.
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setSelectedKepuasan('puas')} 
                    className={`flex-1 py-3 rounded-xl border font-medium flex items-center justify-center gap-2 transition-colors ${
                      selectedKepuasan === 'puas' ? 'bg-[#52c41a] text-white border-[#52c41a]' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle2 size={18} /> Puas
                  </button>
                  <button 
                    onClick={() => setSelectedKepuasan('tidak_puas')} 
                    className={`flex-1 py-3 rounded-xl border font-medium flex items-center justify-center gap-2 transition-colors ${
                      selectedKepuasan === 'tidak_puas' ? 'bg-[#ff4d4f] text-white border-[#ff4d4f]' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <XCircle size={18} /> Tidak Puas
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="md:w-80 p-6 border-t md:border-t-0 md:border-l border-gray-100 flex flex-col justify-center bg-gray-50/30">
            {hasFeedback && !isEditingFeedback ? (
              <div className="text-center w-full">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-3">
                  <CheckCircle2 size={24} />
                </div>
                <p className="text-sm font-bold text-green-700 mb-2">Feedback tersimpan</p>
                <p className="text-xs text-gray-500 mb-6">Belum yakin? Anda masih bisa mengubah pilihan feedback.</p>
                <button 
                  onClick={handleBukaEdit} 
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw size={16} /> Ubah Feedback
                </button>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                {selectedKepuasan === 'tidak_puas' ? (
                  <div className="flex-1 flex flex-col mb-4">
                    <label className="text-xs font-bold text-[#ff4d4f] uppercase flex items-center gap-2 mb-2">
                      <AlertCircle size={14} /> Alasan Tidak Puas
                    </label>
                    <textarea
                      rows={4} 
                      value={alasan} 
                      onChange={(e) => setAlasan(e.target.value)}
                      className="w-full flex-1 px-3 py-2 border border-red-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 resize-none"
                      placeholder="Tuliskan alasan..."
                    />
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-gray-400 text-sm italic mb-4 text-center">
                    {selectedKepuasan === 'puas' ? 'Terima kasih! Silakan kirim feedback Anda.' : 'Silakan pilih salah satu opsi.'}
                  </div>
                )}

                <div className="flex gap-2 justify-end mt-auto">
                  {isEditingFeedback && (
                    <button 
                      onClick={() => setIsEditingFeedback(false)} 
                      className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors bg-white"
                    >
                      Batal
                    </button>
                  )}
                  <button 
                    onClick={handleKirimFeedback} 
                    disabled={isLoading || !selectedKepuasan}
                    className={`px-6 py-2 text-sm text-white rounded-xl disabled:opacity-50 transition-colors flex items-center gap-2 ${
                      selectedKepuasan === 'tidak_puas' ? 'bg-[#ff4d4f] hover:bg-[#d9363e]' : 'bg-[#52c41a] hover:bg-[#389e0d]'
                    }`}
                  >
                    {isLoading ? 'Menyimpan...' : 'Kirim Feedback'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] p-6 sm:p-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Kode Tiket</p>
            <h4 className="text-lg font-mono font-bold text-[#1d4ed8]">{data?.kode_tiket || '-'}</h4>
          </div>
          <span className={`px-3 py-1 border rounded-full text-xs font-semibold capitalize ${getStatusColor(data?.status)}`}>
            {data?.status === 'menunggu_konfirmasi' ? 'Menunggu Konfirmasi Anda' : data?.status?.replace('_', ' ') || 'Baru'}
          </span>
        </div>

        <div className="h-px bg-gray-100 mb-4"></div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 rounded-xl text-[#1d4ed8]"><Tag size={18} /></div>
            <div>
              <p className="text-xs text-gray-500">Kategori</p>
              <p className="text-sm font-semibold text-gray-800">{data?.kategori?.nama_kategori || 'Lainnya'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 rounded-xl text-[#1d4ed8]"><Calendar size={18} /></div>
            <div>
              <p className="text-xs text-gray-500">Tanggal Dikirim</p>
              <p className="text-sm font-semibold text-gray-800">
                {data?.created_at ? new Date(data.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
            <FileText size={14} /> Isi Pengaduan
          </p>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap mb-4">
            {data?.isi_pengaduan || '-'}
          </div>
          
          {fileUrl && (
            <div>
              <p className="text-xs text-gray-500 mb-2">Lampiran Anda (Klik untuk memperbesar)</p>
              {isImage ? (
                <div 
                  onClick={() => setPreviewImage(fileUrl)} 
                  className="inline-block border border-gray-200 rounded-xl overflow-hidden max-w-lg bg-gray-50 hover:opacity-90 transition-opacity cursor-pointer relative group"
                >
                  <img src={fileUrl} alt="Lampiran" className="w-full h-auto object-contain max-h-[400px]" />
                  <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center">
                    <span className="text-white font-medium bg-black/50 px-3 py-1.5 rounded-lg text-sm">Perbesar Gambar</span>
                  </div>
                </div>
              ) : (
                <a href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-[#1d4ed8] bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors">
                  <Paperclip size={16} /> Lihat Lampiran (PDF)
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] p-6 sm:p-8">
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
                className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] text-sm resize-none"
              />
              <button type="submit" disabled={isLoading} className="px-6 bg-[#1d4ed8] text-white rounded-xl font-medium hover:bg-[#1e40af] disabled:opacity-70 flex items-center justify-center">
                <Send size={18} />
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-4">
        <button onClick={onReset} className="px-6 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors w-full sm:w-auto">
          Cek Kode Lain
        </button>
        <Link href="/pengaduan/buat" className="px-6 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors w-full sm:w-auto text-center">
          Buat Pengaduan Baru
        </Link>
      </div>

    
      {previewImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer"
          onClick={() => setPreviewImage(null)} // <-- KETIKA AREA GELAP DIKLIK, TUTUP MODAL
        >
          <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center">
            <button 
              onClick={() => setPreviewImage(null)} 
              className="absolute -top-12 right-0 md:-right-12 p-2 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
            <img 
              src={previewImage} 
              alt="Preview Lampiran" 
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl cursor-default" 
              onClick={(e) => e.stopPropagation()} // <-- MENCEGAH GAMBAR TERTUTUP SAAT DIKLIK
            />
          </div>
        </div>
      )}
    </div>
  );
}