// src\components\operator\pengaduan\OperatorDetailModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { 
  X, User, Shield, Send, CheckCircle, AlertTriangle, 
  Paperclip, MessageSquare
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getDetailPengaduanOperator, 
  balasPengaduanOperator, 
  updateStatusPengaduanOperator
} from '@/lib/api/pengaduan';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ImagePreviewModal from '@/components/ui/ImagePreviewModal';

export default function OperatorDetailModal({ isOpen, onClose, pengaduanId, onRefresh }: any) {
  const [data, setData] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [balasan, setBalasan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // STATE UNTUK LIGHTBOX PREVIEW GAMBAR
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Lampiran dicoba tampil sebagai gambar dulu; kalau gagal dimuat, tampil sebagai tautan biasa
  const [lampiranBukanGambar, setLampiranBukanGambar] = useState(false);

  useEffect(() => {
    const rawData = localStorage.getItem('sipp_user') || localStorage.getItem('user');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        setCurrentUser(parsed?.data?.user || parsed?.user || parsed);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    setLampiranBukanGambar(false);
  }, [data?.lampiran_url, data?.lampiran]);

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

  // Tambah N hari kerja (Senin-Jumat), sesuai aturan auto-close backend
  const tambahHariKerja = (mulai: Date, hari: number) => {
    const d = new Date(mulai);
    let sisa = hari;
    while (sisa > 0) {
      d.setDate(d.getDate() + 1);
      const hariKe = d.getDay();
      if (hariKe !== 0 && hariKe !== 6) sisa--;
    }
    return d;
  };

  // Hitung sisa hari kerja (Senin-Jumat) dari sekarang sampai batas; Sabtu/Minggu tidak dihitung
  const hitungSisaHariKerja = (batas: Date) => {
    const d = new Date();
    let sisa = 0;
    while (d < batas) {
      d.setDate(d.getDate() + 1);
      const hariKe = d.getDay();
      if (hariKe !== 0 && hariKe !== 6) sisa++;
    }
    return sisa;
  };

  const getSisaAutoSelesai = () => {
    if (data?.is_auto_closed) return 'Ditutup otomatis';
    if (data?.status === 'selesai') return 'Selesai';
    // Operator hanya terkena auto-close saat menunggu konfirmasi pengadu (2 hari kerja)
    if (data?.status !== 'menunggu_konfirmasi' || !data?.menunggu_konfirmasi_sejak) return '-';
    const deadline = tambahHariKerja(new Date(data.menunggu_konfirmasi_sejak), 2).getTime();
    const selisih = deadline - new Date().getTime();
    if (selisih < 0) return 'Segera ditutup';
    return `${hitungSisaHariKerja(new Date(deadline))} hari kerja`;
  };

  if (!isOpen) return null;

  const status = data?.status?.toLowerCase();
  const balasTerkunci = status === 'menunggu_konfirmasi';
  const hasFeedback = data?.status_kepuasan === 'puas' || data?.status_kepuasan === 'tidak_puas';
  const namaOperator = currentUser?.name || currentUser?.nama || 'Operator';
  
  const bidangOperator = 
    data?.bidang?.nama_bidang || 
    data?.kategori?.bidang?.nama_bidang || 
    currentUser?.bidang?.nama_bidang || 
    '-';

  const fileUrl = data?.lampiran_url || data?.lampiran || '';
  // URL lampiran dari backend tidak berakhiran nama file (bentuknya .../lampiran), jadi tipe tidak bisa ditebak dari ekstensi
  const jelasDokumen = /\.(pdf|docx?|xlsx?|pptx?)(\?.*)?$/i.test(fileUrl);
  const isImage = !jelasDokumen && !lampiranBukanGambar;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <Card padding="none" className="rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        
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

            {data?.is_auto_closed && (
              <div className="bg-warning-50 border border-warning-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="text-warning-500 shrink-0 mt-0.5" size={20} />
                <p className="text-sm text-gray-800">
                  <strong>Ditutup Otomatis</strong> — {data.close_type === 'auto_baru' ? 'tidak diteruskan ke operator' : 'pengadu tidak konfirmasi'}
                  {data.diselesaikan_pada && ` pada ${new Date(data.diselesaikan_pada).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}`}.
                </p>
              </div>
            )}
            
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

            <Card padding="md" className="shadow-sm">
              <div className="flex items-center gap-2 mb-3 text-gray-700 font-semibold text-sm">
                <MessageSquare size={16} /> ISI PENGADUAN
              </div>
              <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed mb-4">
                {data?.isi_pengaduan}
              </p>
              
              {fileUrl ? (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Lampiran Pendukung (Klik untuk memperjelas):</p>
                  {isImage ? (
                    <div 
                      onClick={() => setPreviewImage(fileUrl)} 
                      className="inline-block border border-gray-200 rounded-lg overflow-hidden max-w-lg bg-gray-50 hover:opacity-90 transition-opacity cursor-pointer relative group"
                    >
                      <img 
                        src={fileUrl} 
                        alt="Lampiran Pengaduan" 
                        className="w-full h-auto object-contain max-h-[400px]" 
                        onError={() => setLampiranBukanGambar(true)}
                      />
                      <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center">
                        <span className="text-white font-medium bg-black/50 px-3 py-1.5 rounded-lg text-sm">Perbesar Gambar</span>
                      </div>
                    </div>
                  ) : (
                    <a href={fileUrl} target="_blank" rel="noreferrer" className="text-sm text-primary-700 hover:underline inline-flex items-center gap-2 font-medium bg-primary-50 px-4 py-2 rounded-lg">
                      <Paperclip size={16} /> Buka Lampiran
                    </a>
                  )}
                </div>
              ) : (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 italic">Tidak ada lampiran.</p>
                </div>
              )}
            </Card>

            <Card padding="md" className="shadow-sm flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-4 text-gray-700 font-semibold text-sm">
                <MessageSquare size={16} /> PERCAKAPAN ({data?.thread?.length || 0})
              </div>
              
              <div className="space-y-4 mb-4 pr-2">
                {data?.thread?.map((chat: any, i: number) => {
                  const isOp = chat?.penulis_tipe === 'operator';
                  return (
                    <div key={i} className={`flex flex-col ${isOp ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-2 mb-1 px-1">
                        {isOp ? <Shield size={12} className="text-primary-500" /> : <User size={12} className="text-gray-500" />}
                        <span className="text-xs font-semibold text-gray-600">{chat?.penulis_nama || (isOp ? 'Operator' : 'Pengadu')}</span>
                        <span className="text-[10px] text-gray-400">
                          {chat?.created_at ? new Date(chat.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                        </span>
                      </div>
                      <div className={`max-w-[85%] p-3 rounded-lg text-sm ${isOp ? 'bg-primary-50 text-primary-900 border border-primary-100 rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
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
                      disabled={balasTerkunci}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-600 text-sm resize-none focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                    />
                    <div className="flex justify-end">
                      <Button type="submit" variant={balasTerkunci ? 'outline' : 'primary'} isLoading={isSubmitting} disabled={balasTerkunci}>
                        {!isSubmitting && <Send size={16} />} Kirim
                      </Button>
                    </div>
                  </div>
                </form>
              )}
            </Card>
          </div>

          <div className="w-full lg:w-80 flex flex-col gap-4">
            
            <Card padding="md" className="shadow-sm space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Status</p>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  data?.is_auto_closed ? 'bg-gray-200 text-gray-600' :
                  status === 'menunggu_konfirmasi' ? 'bg-warning-100 text-warning-700' :
                  status === 'selesai' ? 'bg-success-100 text-success-700' :
                  status === 'diproses' ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {data?.is_auto_closed ? 'Ditutup Otomatis' : (status?.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Baru')}
                </span>
              </div>

              <div className="space-y-2 pt-2">
                {status === 'menunggu_konfirmasi' && (
                  <>
                    <Button 
                      variant={hasFeedback ? 'success' : 'outline'}
                      onClick={() => handleUpdateStatus('selesai')} 
                      disabled={!hasFeedback}
                      title={!hasFeedback ? "Pengadu belum memberikan feedback." : ""}
                      className="w-full"
                    >
                      <CheckCircle size={16} /> Selesai
                    </Button>
                    {!hasFeedback && <p className="text-xs text-danger-500 text-center italic">Menunggu feedback pengadu</p>}
                  </>
                )}

                {(status === 'baru_diteruskan' || status === 'diproses') && (
                  <Button 
                    variant="primary"
                    onClick={() => handleUpdateStatus('menunggu_konfirmasi')} 
                    disabled={!data?.bisa_selesai} 
                    title={!data?.bisa_selesai ? "Balas pengaduan terlebih dahulu sebelum menyelesaikan." : ""}
                    className="w-full"
                  >
                    Selesai Ditangani
                  </Button>
                )}
              </div>
            </Card>

            <Card padding="md" className="shadow-sm">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Operator</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                  {namaOperator.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{namaOperator}</p>
                  <p className="text-xs text-gray-500">{bidangOperator}</p>
                </div>
              </div>
            </Card>

            <Card padding="md" className="shadow-sm">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Info Tambahan</p>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Sisa auto-selesai</span>
                  <span className="font-medium text-warning-600">
                    {getSisaAutoSelesai()}
                  </span>
                </div>
              </div>
            </Card>
            
            {hasFeedback && (
              <Card padding="md" className="shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Feedback Pengadu</p>
                <div className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold ${
                  data?.status_kepuasan === 'puas' ? 'bg-success-50 text-success-700 border border-success-100' : 'bg-danger-50 text-danger-700 border border-danger-100'
                }`}>
                  {data?.status_kepuasan === 'puas' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                  {data?.status_kepuasan === 'puas' ? 'Puas' : 'Tidak Puas'}
                </div>
                
                {data?.status_kepuasan === 'tidak_puas' && data?.alasan_tidak_puas && (
                  <div className="mt-3 bg-danger-50 border border-danger-100 p-3 rounded-lg">
                    <p className="text-xs text-danger-600 italic leading-relaxed">
                      "{data.alasan_tidak_puas}"
                    </p>
                  </div>
                )}
              </Card>
            )}

          </div>
        </div>
      </Card>

      <ImagePreviewModal 
        src={previewImage} 
        onClose={() => setPreviewImage(null)} 
      />
    </div>
  );
}