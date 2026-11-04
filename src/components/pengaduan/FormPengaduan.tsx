'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Paperclip, AlertCircle, Copy, CheckCircle2, Info, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { getKategoriPengaduan, submitPengaduan } from '@/lib/api/pengaduan';

export default function FormPengaduan() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [kategoriList, setKategoriList] = useState<any[]>([]);
  const [kategoriId, setKategoriId] = useState('');
  const [isiPengaduan, setIsiPengaduan] = useState('');
  const [lampiran, setLampiran] = useState<File | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // State Modal Sukses & Konfirmasi
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [kodeTiket, setKodeTiket] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false); // Wajib Poin 3.1.C

  useEffect(() => {
    const fetchKategori = async () => {
      try {
        const res = await getKategoriPengaduan();
        setKategoriList(res?.data?.data || res?.data || res || []);
      } catch (error) {
        // PERBAIKAN: Dummy data dihapus, ganti dengan array kosong & notifikasi error
        console.warn('Gagal memuat kategori dari server:', error);
        setKategoriList([]); 
        toast.error('Gagal memuat kategori. Pastikan server backend menyala.');
      }
    };
    fetchKategori();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) return toast.error('Format file harus PDF, JPG, atau PNG.');
    if (file.size > 5 * 1024 * 1024) return toast.error('Ukuran file maksimal 5MB.');
    setLampiran(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kategoriId) return toast.error('Pilih kategori pengaduan terlebih dahulu.');
    if (isiPengaduan.length < 20) return toast.error('Isi pengaduan minimal 20 karakter.');
    if (!isChecked) return toast.error('Anda harus menyetujui pernyataan anonim.');

    setIsLoading(true);
    try {
      const payload = { kategori_id: kategoriId, isi_pengaduan: isiPengaduan, lampiran };
      const res = await submitPengaduan(payload);
      
      const newTiket = res?.data?.kode_tiket || res?.kode_tiket;
      if (newTiket) {
        setKodeTiket(newTiket);
        setIsSuccessModalOpen(true);
        
        // Poin 3.1.A: Auto-Save localStorage
        const savedComplaints = JSON.parse(localStorage.getItem('sipp_pengaduan') || '[]');
        savedComplaints.push({ kode_tiket: newTiket, tanggal: new Date().toISOString(), status_terakhir: 'baru' });
        localStorage.setItem('sipp_pengaduan', JSON.stringify(savedComplaints));
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mengirim pengaduan.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(kodeTiket);
    setIsCopied(true);
    toast.success('Kode tiket berhasil disalin!');
    setTimeout(() => setIsCopied(false), 3000);
  };

  // Fungsi Download TXT (Poin 3.1.C)
  const downloadTxt = () => {
    const element = document.createElement("a");
    const file = new Blob([`Kode Tiket Pengaduan SIPP BKPSDM:\n\n${kodeTiket}\n\nSimpan kode ini. Tidak dapat dipulihkan jika hilang.`], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Tiket_Pengaduan_${kodeTiket}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Sampaikan Pengaduan Anda</h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
          Sampaikan keluhan, saran, atau laporan terkait pelayanan BKPSDM. Identitas Anda tidak akan diminta maupun disimpan.
        </p>
      </div>

      <div className="bg-[#fff9e6] border border-[#ffe58f] rounded-lg p-4 mb-6 flex items-start gap-3">
        <Info className="text-[#faad14] shrink-0 mt-0.5" size={20} />
        <p className="text-sm text-gray-800">
          Setelah dikirim, Anda akan menerima <strong className="font-semibold">kode tiket</strong> untuk memeriksa status dan melihat balasan dari admin. Simpan kode tiket Anda — <strong className="font-semibold">kode tidak dapat dipulihkan jika hilang.</strong>
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Kategori Pengaduan <span className="text-red-500">*</span></label>
            <select
              value={kategoriId} onChange={(e) => setKategoriId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] text-gray-700 bg-white text-sm"
            >
              <option value="">-- Pilih Kategori --</option>
              {kategoriList?.map((k: any) => <option key={k.id} value={k.id}>{k.nama_kategori || k.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Isi Pengaduan <span className="text-red-500">*</span></label>
            <textarea
              rows={6} value={isiPengaduan} onChange={(e) => setIsiPengaduan(e.target.value)}
              placeholder="Jelaskan secara rinci keluhan/laporan Anda..."
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] text-gray-700 resize-none text-sm"
            />
            <div className="flex justify-between mt-1.5 text-xs text-gray-500">
              <span>Minimal 20 karakter</span>
              <span>{isiPengaduan.length} karakter</span>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Lampiran Pendukung <span className="text-gray-400">(opsional)</span></label>
            <div onClick={() => fileInputRef.current?.click()} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 flex items-center gap-2 cursor-pointer hover:bg-gray-50 transition-colors bg-white">
              <Paperclip className="text-gray-400" size={18} />
              <span className="text-sm text-gray-400 truncate">{lampiran ? lampiran.name : 'Nama file lampiran, contoh: bukti-foto.jpg'}</span>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">Format didukung: PDF, JPG, PNG (maks. 5 MB).</p>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={isChecked} onChange={(e) => setIsChecked(e.target.checked)} className="mt-1 w-4 h-4 text-[#1d4ed8] rounded border-gray-300 focus:ring-[#1d4ed8]" />
              <span className="text-sm text-gray-600 leading-relaxed">Saya memahami bahwa pengaduan ini bersifat anonim dan saya <strong className="font-semibold text-gray-800">bertanggung jawab menyimpan kode tiket</strong>.</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            <button type="button" onClick={() => router.back()} className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 bg-white">Batal</button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 bg-[#1d4ed8] text-white text-sm rounded-lg font-medium hover:bg-[#1e40af] disabled:bg-blue-300 flex items-center gap-2">
              {isLoading ? 'Mengirim...' : 'Kirim Pengaduan'}
            </button>
          </div>
        </form>
      </div>

      {/* MODAL SUKSES DENGAN CHECKBOX & DOWNLOAD (.txt) */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-8 text-center">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Pengaduan Berhasil Dikirim</h3>
            <p className="text-gray-500 text-sm mb-6">Simpan kode tiket di bawah ini untuk melacak status pengaduan Anda.</p>
            
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 flex items-center justify-between">
              <span className="text-xl font-mono font-bold tracking-widest text-[#1d4ed8]">{kodeTiket}</span>
              <div className="flex gap-2">
                <button onClick={downloadTxt} className="p-2 bg-white rounded-lg border border-gray-200 text-gray-600 hover:text-[#1d4ed8]" title="Download TXT">
                  <Download size={20} />
                </button>
                <button onClick={copyToClipboard} className="p-2 bg-white rounded-lg border border-gray-200 text-gray-600 hover:text-[#1d4ed8]" title="Salin Kode">
                  {isCopied ? <CheckCircle2 size={20} className="text-green-500" /> : <Copy size={20} />}
                </button>
              </div>
            </div>

            <div className="bg-red-50 border border-red-100 rounded-lg p-4 flex items-start gap-3 text-left mb-6">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-red-700">Karena anonim, <strong>kode tiket tidak dapat dipulihkan jika hilang</strong>. Harap screenshot atau catat kode ini.</p>
            </div>

            {/* Checkbox Wajib Sesuai Poin 3.1.C */}
            <label className="flex items-start gap-3 text-left mb-6 p-4 bg-gray-50 rounded-lg cursor-pointer border border-gray-200">
              <input type="checkbox" checked={isConfirmed} onChange={(e) => setIsConfirmed(e.target.checked)} className="mt-1 w-4 h-4 text-[#1d4ed8] rounded focus:ring-[#1d4ed8]" />
              <span className="text-sm text-gray-700">
                Saya mengerti dan menyimpan kode tiket ini. Saya sadar bahwa kode tiket <strong>TIDAK DAPAT DIPULIHKAN</strong> jika hilang karena pengaduan ini bersifat anonim.
              </span>
            </label>

            <div className="flex gap-3">
              <button 
                onClick={() => router.push('/pengaduan-saya')} 
                disabled={!isConfirmed} 
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Pengaduan Saya
              </button>
              <button 
                onClick={() => router.push('/pengaduan/cek')} 
                disabled={!isConfirmed} 
                className="flex-1 px-4 py-2.5 bg-[#1d4ed8] text-white rounded-lg font-medium hover:bg-[#1e40af] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cek Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}