// src/components/pengaduan/DetailPengaduanPublik.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation'; 
import { 
  Send, CheckCircle2, XCircle, User, Shield, 
  MessageSquare, Clock, Tag, Calendar, Paperclip,
  AlertCircle, FileText, Lock  
} from 'lucide-react';
import { showToast } from '@/lib/toast';
import { balasPengaduanPublik, beriFeedbackPublik } from '@/lib/api/pengaduan';
import Button from '@/components/ui/Button';
import ImagePreviewModal from '@/components/ui/ImagePreviewModal';

const PESAN_AUTO_CLOSE: Record<string, string> = {
  auto_baru: 'Pengaduan ditutup otomatis karena tidak diproses dalam 2 hari kerja.',
  auto_konfirmasi: 'Pengaduan ditutup otomatis karena konfirmasi tidak diberikan dalam 2 hari kerja.',
};

interface Props {
  data: any;
  onRefresh: () => void;
  onReset: () => void;
}

export default function DetailPengaduanPublik({ data, onRefresh, onReset }: Props) {
  const router = useRouter(); 
  const [balasan, setBalasan] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [selectedKepuasan, setSelectedKepuasan] = useState<'puas' | 'tidak_puas' | null>(null);
  const [alasan, setAlasan] = useState('');
  
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const hasFeedback = data?.status_kepuasan === 'puas' || data?.status_kepuasan === 'tidak_puas';
  const fileUrl = data?.lampiran_url || data?.lampiran || '';
  const isImage = fileUrl.toLowerCase().match(/\.(jpeg|jpg|gif|png|webp)$/i);

  // Alamat lampiran dari backend tidak berakhiran .jpg/.png, jadi jenis file dicek lewat Content-Type
  const [isImageByType, setIsImageByType] = useState(false);
  const [sudahDicek, setSudahDicek] = useState(false);
  useEffect(() => {
    if (!fileUrl || isImage) return;
    let batal = false;
    setSudahDicek(false);
    setIsImageByType(false);
    fetch(fileUrl, { method: 'HEAD' })
      .then((res) => {
        if (!batal && res.headers.get('content-type')?.startsWith('image/')) {
          setIsImageByType(true);
        }
      })
      .catch(() => {})
      .finally(() => { if (!batal) setSudahDicek(true); });
    return () => { batal = true; };
  }, [fileUrl, isImage]);
  const tampilSebagaiGambar = !!isImage || isImageByType;
  const sedangMemeriksaLampiran = !isImage && !sudahDicek;

  const handleBalas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balasan.trim()) return showToast.error({ message: 'Balasan tidak boleh kosong.' });
    setIsLoading(true);
    try {
      await balasPengaduanPublik(data?.kode_tiket, balasan);
      showToast.success({ title: 'Balasan Terkirim', message: 'Tanggapan Anda berhasil dikirim.' });
      setBalasan('');
      onRefresh(); 
    } catch (error: any) {
      showToast.error({ title: 'Gagal', message: error?.response?.data?.message || 'Gagal mengirim balasan.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKirimFeedback = async () => {
    if (!selectedKepuasan) return showToast.warning({ message: 'Pilih Puas atau Tidak Puas terlebih dahulu.' });
    if (selectedKepuasan === 'tidak_puas' && !alasan.trim()) {
      return showToast.warning({ message: 'Mohon isi alasan mengapa Anda tidak puas.' });
    }

    setIsLoading(true);
    try {
      const res = await beriFeedbackPublik(data?.kode_tiket, { 
        status_kepuasan: selectedKepuasan as any, 
        alasan_tidak_puas: selectedKepuasan === 'tidak_puas' ? alasan : undefined 
      });
      
      const nextAction = res?.data?.next_action || res?.next_action;
      
      if (nextAction === 'fill_survey') {
        showToast.success({ title: 'Feedback Terkirim', message: 'Mengarahkan ke survei...' });
        setTimeout(() => router.push('/survei'), 2000);
      } else {
        showToast.success({ title: 'Terima Kasih', message: 'Terima kasih atas feedback Anda!' });
        onRefresh();
      }
    } catch (error: any) {
      const pesanError = String(error?.response?.data?.message || '').toLowerCase();
      if (error?.response?.status === 422 && pesanError.includes('menunggu konfirmasi')) {
        // Pengaduan keburu ditutup otomatis saat pengadu membuka halaman ini
        showToast.error({ title: 'Gagal', message: 'Pengaduan sudah ditutup. Waktu konfirmasi Anda sudah habis.' });
        onRefresh();
      } else {
        showToast.error({ title: 'Gagal', message: error?.response?.data?.message || 'Gagal mengirim feedback.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'baru': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'diproses': return 'bg-primary-100 text-primary-700 border-primary-200';
      case 'menunggu_konfirmasi': return 'bg-warning-100 text-warning-700 border-warning-200';
      case 'selesai': return 'bg-success-100 text-success-700 border-success-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-4xl mx-auto">
      
      {/* 1. STATUS CARD */}
      <div className={`w-full px-5 py-4 flex items-center gap-4 rounded-xl border ${
        data?.status === 'menunggu_konfirmasi'
          ? 'bg-warning-50/50 border-warning-200'
          : 'bg-white border-gray-200'
      }`}>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
          data?.status === 'menunggu_konfirmasi'
            ? 'bg-warning-100 border-warning-200 text-warning-600'
            : 'bg-primary-50 border-primary-100 text-primary-600'
        }`}>
          {data?.status === 'selesai' && !data?.is_auto_closed ? <CheckCircle2 size={20} /> : <Clock size={20} />}
        </div>
        <div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-0.5">Status Saat Ini</p>
          <h3 className={`text-sm font-bold capitalize ${
            data?.status === 'menunggu_konfirmasi' ? 'text-warning-700' : 'text-gray-900'
          }`}>
            {data?.is_auto_closed ? 'Ditutup Otomatis' : data?.status === 'menunggu_konfirmasi' ? 'Menunggu Konfirmasi Anda' : data?.status?.replace('_', ' ') || 'Baru'}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {data?.is_auto_closed
              ? (PESAN_AUTO_CLOSE[data?.close_type] || 'Pengaduan ditutup otomatis.')
              : data?.status === 'selesai' 
              ? 'Pengaduan selesai.' 
              : data?.status === 'menunggu_konfirmasi' 
                ? 'Operator selesai. Mohon beri feedback.' 
                : 'Status pengaduan saat ini.'}
          </p>
        </div>
      </div>

      {/* 2. FEEDBACK SECTION */}
      {(data?.bisa_feedback === true || hasFeedback) && (
        <div className="w-full rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
          <p className="text-[11px] font-bold text-gray-500 uppercase flex items-center gap-2 mb-3">
            <Clock size={14} className="text-warning-500" /> KONFIRMASI KEPUASAN
          </p>
          
          {hasFeedback ? (
            <div>
              <h3 className="text-base font-bold text-gray-900 mb-1">Terima kasih atas feedback Anda</h3>
              <p className="text-xs text-gray-500 mb-3">Feedback telah dikunci dan tidak dapat diubah.</p>
              <div className={`p-3 rounded-lg border ${
                data?.status_kepuasan === 'puas' ? 'bg-success-50 border-success-200' : 'bg-danger-50 border-danger-200'
              }`}>
                <p className={`text-xs font-bold flex items-center gap-2 ${
                  data?.status_kepuasan === 'puas' ? 'text-success-700' : 'text-danger-700'
                }`}>
                  {data?.status_kepuasan === 'puas' ? <CheckCircle2 size={16} /> : <XCircle size={16} />} 
                  Anda memilih: {data?.status_kepuasan === 'puas' ? 'PUAS' : 'TIDAK PUAS'}
                </p>
                {data?.status_kepuasan === 'tidak_puas' && data?.alasan_tidak_puas && (
                  <p className="text-[11px] text-danger-600 mt-1.5 italic">"{data.alasan_tidak_puas}"</p>
                )}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-base font-bold text-gray-900 mb-1">Apakah Anda puas dengan penanganan ini?</h3>
              <p className="text-xs text-gray-500 mb-4">Feedback hanya dapat diisi <strong>satu kali</strong>.</p>
              
              {/* TOMBOL AWAL */}
              {!selectedKepuasan && (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    type="button"
                    onClick={() => setSelectedKepuasan('puas')} 
                    className="flex-1 py-2.5 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-400 transition-all"
                  >
                    <CheckCircle2 size={16} /> Puas
                  </button>
                  <button 
                    type="button"
                    onClick={() => setSelectedKepuasan('tidak_puas')} 
                    className="flex-1 py-2.5 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-400 transition-all"
                  >
                    <XCircle size={16} /> Tidak Puas
                  </button>
                </div>
              )}

              {/* KOTAK KONFIRMASI (Copywriting & Layout Dirapikan) */}
              {selectedKepuasan && (
                <div className={`p-4 rounded-xl border animate-in fade-in zoom-in-95 duration-200 ${
                  selectedKepuasan === 'puas' 
                    ? 'bg-success-50/50 border-success-200' 
                    : 'bg-danger-50/50 border-danger-200'
                }`}>
                  
                  {/* Header Konfirmasi */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      selectedKepuasan === 'puas' ? 'bg-success-100 text-success-600' : 'bg-danger-100 text-danger-600'
                    }`}>
                      {selectedKepuasan === 'puas' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${selectedKepuasan === 'puas' ? 'text-success-700' : 'text-danger-700'}`}>
                        {selectedKepuasan === 'puas' ? 'Konfirmasi Kepuasan' : 'Konfirmasi Ketidakpuasan'}
                      </p>
                      <p className="text-xs text-gray-600">
                        {selectedKepuasan === 'puas' 
                          ? 'Anda akan mengirim feedback bahwa Anda PUAS dengan penanganan ini.' 
                          : 'Mohon berikan alasan mengapa Anda TIDAK PUAS dengan penanganan ini.'}
                      </p>
                    </div>
                  </div>

                  {/* INPUT ALASAN JIKA TIDAK PUAS */}
                  {selectedKepuasan === 'tidak_puas' && (
                    <div className="mb-4">
                      <textarea
                        rows={3} 
                        value={alasan} 
                        onChange={(e) => setAlasan(e.target.value)}
                        className="w-full px-3 py-2 border border-danger-200 rounded-lg text-sm focus:ring-1 focus:ring-danger-500 focus:border-danger-500 focus:outline-none bg-white resize-none placeholder:text-gray-400"
                        placeholder="Tuliskan alasan Anda di sini (wajib diisi)..."
                      />
                    </div>
                  )}

                  {/* TOMBOL KIRIM & BATAL */}
                  <div className="flex gap-2 justify-end pt-3 border-t border-black/5">
                    <button
                      type="button"
                      onClick={() => setSelectedKepuasan(null)}
                      className="px-4 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleKirimFeedback}
                      disabled={isLoading || (selectedKepuasan === 'tidak_puas' && !alasan.trim())}
                      className={`px-5 py-2 text-xs font-bold text-white rounded-lg transition-all ${
                        isLoading || (selectedKepuasan === 'tidak_puas' && !alasan.trim())
                          ? 'bg-gray-300 cursor-not-allowed'
                          : selectedKepuasan === 'puas'
                            ? 'bg-success-600 hover:bg-success-700'
                            : 'bg-danger-600 hover:bg-danger-700'
                      }`}
                    >
                      {isLoading ? 'Mengirim...' : 'Kirim Feedback'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      )}

      {/* 3. DETAIL TIKET */}
      <div className="w-full rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[11px] text-gray-500 mb-1">Kode Tiket</p>
            <h4 className="text-sm font-mono font-bold text-primary-700">{data?.kode_tiket || '-'}</h4>
          </div>
          <span className={`px-2.5 py-1 border rounded-md text-[11px] font-semibold capitalize ${getStatusColor(data?.is_auto_closed ? 'auto_closed' : data?.status)}`}>
            {data?.is_auto_closed ? 'Ditutup Otomatis' : data?.status === 'menunggu_konfirmasi' ? 'Menunggu Konfirmasi' : data?.status?.replace('_', ' ') || 'Baru'}
          </span>
        </div>

        <div className="h-px bg-gray-100 mb-4"></div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600"><Tag size={16} /></div>
            <div>
              <p className="text-[11px] text-gray-500">Kategori</p>
              <p className="text-xs font-semibold text-gray-800">{data?.kategori?.nama_kategori || 'Lainnya'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600"><Calendar size={16} /></div>
            <div>
              <p className="text-[11px] text-gray-500">Tanggal Dikirim</p>
              <p className="text-xs font-semibold text-gray-800">
                {data?.created_at ? new Date(data.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-[11px] text-gray-500 mb-2 flex items-center gap-1">
            <FileText size={12} /> Isi Pengaduan
          </p>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-xs text-gray-700 whitespace-pre-wrap mb-4">
            {data?.isi_pengaduan || '-'}
          </div>
          
          {fileUrl && (
            <div>
              <p className="text-[11px] text-gray-500 mb-2">Lampiran Anda</p>
              {tampilSebagaiGambar ? (
                <div 
                  onClick={() => setPreviewImage(fileUrl)} 
                  className="inline-block border border-gray-200 rounded-lg overflow-hidden max-w-md bg-gray-50 hover:opacity-90 transition-opacity cursor-pointer relative group"
                >
                  <img src={fileUrl} alt="Lampiran" className="w-full h-auto object-contain max-h-[300px]" />
                  <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center">
                    <span className="text-white text-xs font-medium bg-black/50 px-2.5 py-1 rounded">Perbesar</span>
                  </div>
                </div>
              ) : sedangMemeriksaLampiran ? (
                <div className="w-40 h-8 rounded-lg bg-gray-100 animate-pulse" />
              ) : (
                <a href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-medium text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg hover:bg-primary-100 transition-colors">
                  <Paperclip size={14} /> Lihat Lampiran (PDF)
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. PERCAKAPAN */}
      <div className="w-full rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
        <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare size={16} className="text-gray-500" /> Percakapan ({data?.thread?.length || 0})
        </h4>

        {(!data?.thread || data.thread.length === 0) ? (
          <div className="border border-dashed border-gray-200 rounded-lg p-8 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
            <Clock size={24} className="mb-2" />
            <p className="text-xs font-medium">Belum ada percakapan.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {data?.thread?.map((chat: any, index: number) => {
              const isOperator = chat?.penulis_tipe === 'operator';
              return (
                <div key={index} className={`flex ${isOperator ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] rounded-xl p-3 ${isOperator ? 'bg-gray-100 text-gray-800 rounded-tl-sm' : 'bg-primary-700 text-white rounded-tr-sm'}`}>
                    <div className="flex items-center gap-1.5 mb-1 opacity-80">
                      {isOperator ? <Shield size={12} /> : <User size={12} />}
                      <span className="text-[10px] font-semibold">{chat?.penulis_nama || (isOperator ? 'Operator' : 'Anda')}</span>
                    </div>
                    <p className="text-xs whitespace-pre-wrap">{chat?.isi_balasan}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data?.bisa_balas === true ? (
          <form onSubmit={handleBalas} className="mt-4 border-t border-gray-100 pt-4">
            <label className="block text-xs font-medium text-gray-700 mb-2">Balas Operator</label>
            <div className="flex gap-2">
              <textarea
                rows={2} value={balasan} onChange={(e) => setBalasan(e.target.value)}
                placeholder="Tulis balasan Anda di sini..."
                className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-1 focus:ring-primary-600 focus:border-primary-600 text-xs resize-none focus:outline-none"
              />
              <Button type="submit" disabled={isLoading} isLoading={isLoading} className="px-4 py-2 text-xs">
                {!isLoading && <Send size={16} />}
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-4 border-t border-gray-100 pt-4 flex items-center justify-center gap-2 text-gray-500 bg-gray-50 rounded-lg py-3 text-xs font-medium">
            <Lock size={14} />
            {data?.is_auto_closed ? 'Pengaduan sudah ditutup otomatis.' : data?.status === 'selesai' ? 'Pengaduan sudah selesai.' : 'Anda tidak dapat membalas saat ini.'}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-2">
        <Button variant="outline" onClick={onReset} className="w-full sm:w-auto text-xs py-2">
          Cek Kode Lain
        </Button>
        <Link href="/pengaduan/buat" className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors w-full sm:w-auto text-center">
          Buat Pengaduan Baru
        </Link>
      </div>

      <ImagePreviewModal
        src={previewImage}
        onClose={() => setPreviewImage(null)}
        alt="Preview Lampiran"
      />
    </div>
  );
}