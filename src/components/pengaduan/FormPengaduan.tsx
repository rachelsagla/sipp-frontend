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

  // State Modal Sukses
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [kodeTiket, setKodeTiket] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  // 🔥 KUNCI PERBAIKAN: Paksa state kembali kosong saat halaman dirender ulang
  useEffect(() => {
    setIsSuccessModalOpen(false);
    setKodeTiket('');
    setIsConfirmed(false);
    setKategoriId('');
    setIsiPengaduan('');
    setLampiran(null);
    setIsChecked(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  useEffect(() => {
    const fetchKategori = async () => {
      try {
        const res = await getKategoriPengaduan();
        setKategoriList(res?.data?.data || res?.data || res || []);
      } catch (error) {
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

  const downloadTxt = () => {
    const element = document.createElement("a");
    const file = new Blob([`Kode Tiket Pengaduan SIPP BKPSDM:\n\n${kodeTiket}\n\nSimpan kode ini. Tidak dapat dipulihkan jika hilang.`], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Tiket_Pengaduan_${kodeTiket}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // 🔥 KUNCI PERBAIKAN 2: Gunakan window.location.href agar cache Next.js hancur total
  const handleNavigasi = (path: string) => {
    setIsSuccessModalOpen(false);
    window.location.href = path; // Memaksa browser reload, bukan pakai router.push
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

      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm p-4 sm:p-6">
          <div className="flex min-h-full items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl p-6 sm:p-8 text-center relative animate-in fade-in zoom-in duration-300">
              
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} />
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Pengaduan Berhasil Dikirim</h3>
              <p className="text-gray-500 text-sm mb-6">Terima kasih atas laporan Anda. Pengaduan akan segera ditindaklanjuti oleh admin BKPSDM.</p>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 mb-5 bg-gray-50/50">
                <p className="text-sm text-gray-500 mb-2">Kode Tiket Anda</p>
                <span className="text-2xl font-mono font-bold tracking-widest text-[#1d4ed8] block mb-3">{kodeTiket}</span>
                <div className="flex justify-center gap-3">
                  <button 
                    onClick={copyToClipboard} 
                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    {isCopied ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                    Salin Kode
                  </button>
                  <button 
                    onClick={downloadTxt} 
                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    <Download size={16} /> Download
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-left">
                <div className="bg-red-50 border border-red-100 rounded-lg p-4 h-full">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="text-sm font-semibold text-red-700 mb-1">Penting — Simpan Kode Ini</p>
                      <p className="text-sm text-red-600 leading-relaxed">
                        Karena pengaduan bersifat anonim, sistem tidak menyimpan identitas Anda. <strong>Kode tiket ini satu-satunya cara</strong> untuk memeriksa status dan melihat balasan dari admin. Kode <strong>tidak dapat dipulihkan</strong> jika hilang.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 h-full">
                  <p className="text-sm font-semibold text-[#1d4ed8] mb-2">Langkah Selanjutnya</p>
                  <ol className="text-sm text-gray-700 space-y-1.5 list-decimal list-inside ml-1">
                    <li>Simpan kode tiket di tempat yang aman.</li>
                    <li>Buka halaman <strong>Cek Status Pengaduan</strong> dan masukkan kode tiket.</li>
                    <li>Anda bisa melihat riwayat balasan dari admin kapan saja.</li>
                    <li>Pengaduan yang sudah selesai akan berstatus "Selesai".</li>
                  </ol>
                </div>
              </div>

              <label className="flex items-start gap-3 text-left mb-6 p-4 bg-gray-50 rounded-lg cursor-pointer border border-gray-200">
                <input 
                  type="checkbox" 
                  checked={isConfirmed} 
                  onChange={(e) => setIsConfirmed(e.target.checked)} 
                  className="mt-1 w-4 h-4 text-[#1d4ed8] rounded focus:ring-[#1d4ed8]" 
                />
                <span className="text-sm text-gray-700">
                  Saya mengerti dan menyimpan kode tiket ini. Saya sadar bahwa kode tiket <strong>TIDAK DAPAT DIPULIHKAN</strong> jika hilang karena pengaduan ini bersifat anonim.
                </span>
              </label>

              <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                {/* TOMBOL NAVIGASI SUDAH DIGANTI KE WINDOW.LOCATION.HREF */}
                <button 
                  onClick={() => handleNavigasi('/pengaduan/cek')} 
                  disabled={!isConfirmed} 
                  className="flex-1 px-4 py-2.5 bg-[#1d4ed8] text-white rounded-lg font-medium hover:bg-[#1e40af] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cek Status Pengaduan
                </button>
                <button 
                  onClick={() => handleNavigasi('/')} 
                  disabled={!isConfirmed} 
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Kembali ke Beranda
                </button>
              </div>
              
            </div>
          </div>
        </div>
      )}
    </div>
  );
}