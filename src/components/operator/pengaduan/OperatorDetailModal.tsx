'use client';

import { useState, useEffect } from 'react';
import { 
  X, User, Shield, Send, CheckCircle, RotateCcw, AlertTriangle, 
  Paperclip, MessageSquare
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getDetailPengaduanOperator, 
  balasPengaduanOperator, 
  updateStatusPengaduanOperator, 
  reopenPengaduanOperator
} from '@/lib/api/pengaduan';

export default function OperatorDetailModal({ isOpen, onClose, pengaduanId, onRefresh }: any) {
  const [data, setData] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [balasan, setBalasan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReopenMode, setIsReopenMode] = useState(false);
  const [alasanReopen, setAlasanReopen] = useState('');
  
  // STATE UNTUK LIGHTBOX PREVIEW GAMBAR
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    const rawData = localStorage.getItem('sipp_user') || localStorage.getItem('user');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        setCurrentUser(parsed?.data?.user || parsed?.user || parsed);
      } catch (e) {}
    }
  }, []);

  const fetchDetail = async () => {
    try {
      const res = await getDetailPengaduanOperator(pengaduanId);
      setData(res?.data || res);
    } catch (error) {
      toast.error('Gagal memuat detail.');
      onClose();
    }
  };

  useEffect(() => {
    if (isOpen && pengaduanId) fetchDetail();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pengaduanId]);

  const handleBalas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balasan.trim()) return toast.error('Balasan tidak boleh kosong.');
    setIsSubmitting(true);
    try {
      await balasPengaduanOperator(pengaduanId, balasan);
      toast.success('Balasan terkirim!');
      setBalasan('');
      fetchDetail(); 
      onRefresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal membalas.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    try {
      await updateStatusPengaduanOperator(pengaduanId, status);
      toast.success(`Status diubah menjadi ${status.replace('_', ' ')}`);
      fetchDetail();
      onRefresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mengubah status.');
    }
  };

  const handleReopen = async () => {
    if (!alasanReopen.trim()) return toast.error('Alasan wajib diisi.');
    try {
      await reopenPengaduanOperator(pengaduanId, alasanReopen);
      toast.success('Pengaduan berhasil dibatalkan selesainya.');
      setIsReopenMode(false);
      setAlasanReopen('');
      fetchDetail();
      onRefresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal reopen.');
    }
  };

  const getSisaAutoSelesai = () => {
    if (data?.status === 'selesai') return 'Selesai';
    const tanggalPatokan = data?.menunggu_konfirmasi_sejak || data?.diteruskan_pada || data?.created_at;
    if (!tanggalPatokan) return '-';
    const SLA_HARI = 5; 
    const deadline = new Date(tanggalPatokan).getTime() + (SLA_HARI * 24 * 60 * 60 * 1000);
    const now = new Date().getTime();
    const selisih = deadline - now;
    if (selisih < 0) return 'Waktu Habis';
    const sisaHari = Math.ceil(selisih / (1000 * 60 * 60 * 24));
    return `${sisaHari} hari`;
  };

  if (!isOpen) return null;

  const status = data?.status?.toLowerCase();
  const hasFeedback = data?.status_kepuasan === 'puas' || data?.status_kepuasan === 'tidak_puas';
  const namaOperator = currentUser?.name || currentUser?.nama || 'Operator';
  
  const bidangOperator = 
    data?.bidang?.nama_bidang || 
    data?.kategori?.bidang?.nama_bidang || 
    currentUser?.bidang?.nama_bidang || 
    '-';

  const fileUrl = data?.lampiran_url || data?.lampiran || '';
  const isImage = fileUrl.toLowerCase().match(/\.(jpeg|jpg|gif|png|webp)$/i);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        
        <div className="flex justify-between items-start p-6 border-b border-gray-100">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Detail Pengaduan</h3>
            <p className="text-sm text-gray-500 mt-1">{data?.kode_tiket}</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 flex flex-col lg:flex-row gap-6 bg-gray-50/50">
          
          <div className="flex-1 flex flex-col gap-6">
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Kategori</p>
                <p className="text-sm font-medium text-gray-800">{data?.kategori?.nama_kategori || '-'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Bidang</p>
                <p className="text-sm font-medium text-gray-800">{bidangOperator}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Masuk</p>
                <p className="text-sm font-medium text-gray-800">
                  {data?.created_at ? new Date(data.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Diteruskan</p>
                <p className="text-sm font-medium text-gray-800">
                  {data?.diteruskan_pada ? new Date(data.diteruskan_pada).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3 text-gray-700 font-semibold text-sm">
                <MessageSquare size={16} /> ISI PENGADUAN
              </div>
              <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed mb-4">
                {data?.isi_pengaduan}
              </p>
              
              {fileUrl ? (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Lampiran Pendukung (Klik untuk memperbesar):</p>
                  {isImage ? (
                    <div 
                      onClick={() => setPreviewImage(fileUrl)} 
                      className="inline-block border border-gray-200 rounded-lg overflow-hidden max-w-lg bg-gray-50 hover:opacity-90 transition-opacity cursor-pointer relative group"
                    >
                      <img 
                        src={fileUrl} 
                        alt="Lampiran Pengaduan" 
                        className="w-full h-auto object-contain max-h-[400px]" 
                      />
                      <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center">
                        <span className="text-white font-medium bg-black/50 px-3 py-1.5 rounded-lg text-sm">Perbesar Gambar</span>
                      </div>
                    </div>
                  ) : (
                    <a href={fileUrl} target="_blank" rel="noreferrer" className="text-sm text-[#0088cc] hover:underline inline-flex items-center gap-2 font-medium bg-blue-50 px-4 py-2 rounded-lg">
                      <Paperclip size={16} /> Buka Lampiran (PDF/Dokumen)
                    </a>
                  )}
                </div>
              ) : (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 italic">Tidak ada lampiran.</p>
                </div>
              )}
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-4 text-gray-700 font-semibold text-sm">
                <MessageSquare size={16} /> PERCAKAPAN ({data?.thread?.length || 0})
              </div>
              
              <div className="space-y-4 mb-4 pr-2">
                {data?.thread?.map((chat: any, i: number) => {
                  const isOp = chat?.penulis_tipe === 'operator';
                  return (
                    <div key={i} className={`flex flex-col ${isOp ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-2 mb-1 px-1">
                        {isOp ? <Shield size={12} className="text-blue-500" /> : <User size={12} className="text-gray-500" />}
                        <span className="text-xs font-semibold text-gray-600">{chat?.penulis_nama || (isOp ? 'Operator' : 'Pengadu')}</span>
                        <span className="text-[10px] text-gray-400">
                          {chat?.created_at ? new Date(chat.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                        </span>
                      </div>
                      <div className={`max-w-[85%] p-3 rounded-lg text-sm ${isOp ? 'bg-blue-50 text-blue-900 border border-blue-100 rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                        {chat?.isi_balasan}
                      </div>
                    </div>
                  );
                })}
              </div>

              {status !== 'selesai' && (
                <form onSubmit={handleBalas} className="mt-auto pt-4 border-t border-gray-100">
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Balas Sebagai Operator</label>
                  <div className="flex flex-col gap-2">
                    <textarea
                      rows={3} value={balasan} onChange={(e) => setBalasan(e.target.value)}
                      placeholder="Tulis tanggapan..."
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] text-sm resize-none"
                    />
                    <div className="flex justify-end">
                      <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-[#0088cc] text-white rounded-lg font-medium hover:bg-[#0077b3] disabled:opacity-50 flex items-center gap-2 text-sm transition-colors">
                        <Send size={16} /> Kirim
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="w-full lg:w-80 flex flex-col gap-4">
            
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Status</p>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  status === 'menunggu_konfirmasi' ? 'bg-orange-100 text-orange-700' :
                  status === 'selesai' ? 'bg-green-100 text-green-700' :
                  status === 'diproses' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {status?.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Baru'}
                </span>
              </div>

              <div className="space-y-2 pt-2">
                {status === 'menunggu_konfirmasi' && (
                  <>
                    <button 
                      onClick={() => handleUpdateStatus('selesai')} 
                      disabled={!hasFeedback}
                      className={`w-full px-4 py-2.5 text-sm font-medium rounded-lg disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                        hasFeedback ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      <CheckCircle size={16} /> Selesai
                    </button>
                    {!hasFeedback && <p className="text-xs text-red-500 text-center italic">Menunggu feedback pengadu</p>}
                    
                    <button onClick={() => setIsReopenMode(true)} className="w-full px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors">
                      <RotateCcw size={16} /> Batalkan Selesai Ditangani
                    </button>
                  </>
                )}

                {(status === 'baru_diteruskan' || status === 'diproses') && (
                  <button onClick={() => handleUpdateStatus('menunggu_konfirmasi')} className="w-full px-4 py-2.5 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors">
                    Selesai Ditangani
                  </button>
                )}

                {status === 'selesai' && (
                  <button onClick={() => setIsReopenMode(true)} className="w-full px-4 py-2.5 border border-blue-300 text-blue-700 text-sm font-medium rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors">
                    <RotateCcw size={16} /> Reopen Pengaduan
                  </button>
                )}
              </div>

              {isReopenMode && (
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                  <textarea
                    rows={2} value={alasanReopen} onChange={(e) => setAlasanReopen(e.target.value)}
                    placeholder="Alasan pembatalan..."
                    className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#0088cc]"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setIsReopenMode(false)} className="flex-1 py-1.5 text-xs border border-gray-300 rounded bg-white hover:bg-gray-50">Batal</button>
                    <button onClick={handleReopen} className="flex-1 py-1.5 text-xs bg-[#0088cc] text-white rounded hover:bg-[#0077b3]">Simpan</button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Operator</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  {namaOperator.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{namaOperator}</p>
                  <p className="text-xs text-gray-500">{bidangOperator}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Info Tambahan</p>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Terakhir diubah</span>
                  <span className="font-medium text-gray-800">
                    {data?.updated_at ? new Date(data.updated_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Sisa auto-selesai</span>
                  <span className="font-medium text-orange-600">
                    {getSisaAutoSelesai()}
                  </span>
                </div>
              </div>
            </div>
            
            {hasFeedback && (
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Feedback Pengadu</p>
                <div className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold ${
                  data?.status_kepuasan === 'puas' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                }`}>
                  {data?.status_kepuasan === 'puas' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                  {data?.status_kepuasan === 'puas' ? 'Puas' : 'Tidak Puas'}
                </div>
                
                {data?.status_kepuasan === 'tidak_puas' && data?.alasan_tidak_puas && (
                  <div className="mt-3 bg-red-50 border border-red-100 p-3 rounded-lg">
                    <p className="text-xs text-red-600 italic leading-relaxed">
                      "{data.alasan_tidak_puas}"
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* MODAL LIGHTBOX GAMBAR (OPERATOR) */}
            {/* MODAL LIGHTBOX GAMBAR */}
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