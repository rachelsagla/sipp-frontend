  // src/components/pengaduan/FormPengaduan.tsx
  'use client';

  import { useState, useEffect, useRef } from 'react';
  import { useRouter } from 'next/navigation';
  import { Paperclip, AlertCircle, Copy, CheckCircle2, Info, Download, Loader2 } from 'lucide-react';
  import { showToast } from '@/lib/toast';
  import * as htmlToImage from 'html-to-image';
  import { getKategoriPengaduan, submitPengaduan } from '@/lib/api/pengaduan';
  import Card from '@/components/ui/Card';
  import Button from '@/components/ui/Button';

  export default function FormPengaduan() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const tiketCardRef = useRef<HTMLDivElement>(null);

    const [kategoriList, setKategoriList] = useState<any[]>([]);
    const [kategoriId, setKategoriId] = useState('');
    const [isiPengaduan, setIsiPengaduan] = useState('');
    const [lampiran, setLampiran] = useState<File | null>(null);
    const [isChecked, setIsChecked] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    // State untuk menyimpan pesan error pada file
    const [fileError, setFileError] = useState('');

    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [kodeTiket, setKodeTiket] = useState('');
    const [isCopied, setIsCopied] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [tanggalCetak, setTanggalCetak] = useState('');

    useEffect(() => {
      setIsSuccessModalOpen(false);
      setKodeTiket('');
      setIsConfirmed(false);
      setKategoriId('');
      setIsiPengaduan('');
      setLampiran(null);
      setFileError('');
      setIsChecked(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      setTanggalCetak(new Date().toLocaleDateString('id-ID', { 
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
      }));
    }, []);

    useEffect(() => {
      const fetchKategori = async () => {
        try {
          const res = await getKategoriPengaduan();
          setKategoriList(res?.data?.data || res?.data || res || []);
        } catch (error) {
          console.warn('Gagal memuat kategori dari server:', error);
          setKategoriList([]); 
          showToast.error({ message: 'Gagal memuat kategori. Pastikan server backend menyala.' });
        }
      };
      fetchKategori();
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      setFileError(''); // Reset error setiap kali memilih file baru

      const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!validTypes.includes(file.type)) {
        const msg = 'Format file harus PDF, JPG, atau PNG.';
        showToast.error({ message: msg });
        setFileError(msg);
        if (fileInputRef.current) fileInputRef.current.value = ''; 
        return;
      }
      
      if (file.size > 2 * 1024 * 1024) {
        const msg = 'Ukuran file maksimal 2MB.';
        showToast.error({ message: msg });
        setFileError(msg);
        if (fileInputRef.current) fileInputRef.current.value = ''; 
        return;
      }
      
      setLampiran(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Blokir submit jika masih ada error file
      if (fileError) {
        return showToast.error({ message: 'Perbaiki error pada lampiran terlebih dahulu.' });
      }

      if (!kategoriId) return showToast.error({ message: 'Pilih kategori pengaduan terlebih dahulu.' });
      if (isiPengaduan.length < 20) return showToast.error({ message: 'Isi pengaduan minimal 20 karakter.' });
      if (!isChecked) return showToast.error({ message: 'Anda harus menyetujui pernyataan anonim.' });

      setIsLoading(true);
      try {
        const payload = { kategori_id: kategoriId, isi_pengaduan: isiPengaduan, lampiran };
        const res = await submitPengaduan(payload);
        
          const newTiket =
          res?.data?.data?.kode_tiket ||
          res?.data?.kode_tiket ||
          res?.kode_tiket;

        if (newTiket) {
          setKodeTiket(newTiket);
          setIsSuccessModalOpen(true);
          
          const savedComplaints = JSON.parse(localStorage.getItem('sipp_pengaduan') || '[]');
          if (!savedComplaints.some((t: any) => t.kode_tiket === newTiket)) {
            savedComplaints.push({ 
              kode_tiket: newTiket, 
              tanggal: new Date().toISOString(), 
              status_terakhir: 'baru' 
            });
            localStorage.setItem('sipp_pengaduan', JSON.stringify(savedComplaints));
          }
        } else {
          console.log('Respons submit pengaduan:', res);
          showToast.error({ message: 'Kode tiket tidak ditemukan di respons server.' });
        }
      } catch (error: any) {
        showToast.error({ message: error?.response?.data?.message || 'Gagal mengirim pengaduan.' });
      } finally {
        setIsLoading(false);
      }
    };

    const copyToClipboard = () => {
      navigator.clipboard.writeText(kodeTiket);
      setIsCopied(true);
      showToast.success({ message: 'Kode tiket berhasil disalin!' });
      setTimeout(() => setIsCopied(false), 3000);
    };

    const downloadImage = async () => {
      if (!tiketCardRef.current) return;
      setIsDownloading(true);
      
      const tid = showToast.loading({ message: 'Menyiapkan gambar e-ticket...' });

      try {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const dataUrl = await htmlToImage.toPng(tiketCardRef.current, {
          quality: 1,
          pixelRatio: 3, 
          backgroundColor: '#ffffff',
          filter: (node) => {
            if (node.tagName === 'IMG') {
              return (node as HTMLImageElement).complete && (node as HTMLImageElement).naturalWidth > 0;
            }
            return true;
          }
        });

        const link = document.createElement('a');
        link.download = `Bukti-Pengaduan-${kodeTiket}.png`;
        link.href = dataUrl;
        link.click();
        
        showToast.success({ id: tid, message: 'E-Ticket berhasil diunduh' }); 
      } catch (err: any) {
        console.error("Detail Error Download:", err);
        showToast.error({ id: tid, message: `Gagal: ${err.message || 'Error tidak diketahui'}` });
      } finally {
        setIsDownloading(false);
      }
    };

    const handleNavigasi = (path: string) => {
      setIsSuccessModalOpen(false);
      router.push(path);
    };

    const selectedKategori = kategoriList.find((k) => k.id === kategoriId)?.nama_kategori || 'Layanan BKPSDM';

    return (
      <div className="max-w-4xl mx-auto">
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }} aria-hidden="true">
          <div ref={tiketCardRef} style={{ width: '800px', backgroundColor: '#ffffff', fontFamily: 'sans-serif' }} className="p-10">
            <div className="flex items-center border-b-4 border-double border-gray-800 pb-6 mb-8">
              <img src="/logo-bkpsdm.png" alt="Logo BKPSDM" className="w-24 h-24 object-contain mr-6" />
              <div className="text-center flex-1">
                <h1 className="text-2xl font-bold text-gray-900">PEMERINTAH KABUPATEN BULELENG</h1>
                <h2 className="text-3xl font-extrabold text-blue-900">BADAN KEPEGAWAIAN DAN PENGEMBANGAN SDM</h2>
                <p className="text-sm text-gray-600 mt-1">Jalan Baktiseraga, Singaraja, Bali | Email: bkpsdm@bulelengkab.go.id</p>
              </div>
            </div>

            <div className="text-center mb-8">
              <h3 className="text-xl font-bold text-gray-800 uppercase tracking-widest border-b-2 border-gray-300 pb-2 inline-block">
                BUKTI PENGADUAN MASYARAKAT (E-TICKET)
              </h3>
            </div>

            <div className="flex flex-col gap-6">
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Kode Tiket</p>
                  <div className="bg-gray-100 border-2 border-gray-300 border-dashed rounded-lg p-6 text-center">
                    <span className="text-4xl font-mono font-black text-blue-700 tracking-[0.2em]">{kodeTiket}</span>
                  </div>
                </div>

                <table className="w-full text-sm">
                  <tbody>
                    <tr>
                      <td className="py-2 font-semibold text-gray-600 w-1/3">Tanggal Diterbitkan</td>
                      <td className="py-2 text-gray-900">: {tanggalCetak}</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-semibold text-gray-600">Kategori Laporan</td>
                      <td className="py-2 text-gray-900">: {selectedKategori}</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-semibold text-gray-600">Sifat Pengaduan</td>
                      <td className="py-2 text-gray-900">: Anonim</td>
                    </tr>
                  </tbody>
                </table>

                <div className="bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-800 mt-6">
                  <p className="font-bold mb-1">PERHATIAN PENTING:</p>
                  <p>Simpan dokumen/gambar ini sebaik mungkin. Kode tiket ini bersifat <strong>rahasia dan tidak dapat dipulihkan</strong> apabila hilang. Gunakan kode ini untuk melacak status balasan dari operator melalui menu Cek Status Pengaduan.</p>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-4 border-t border-gray-300 text-center text-xs text-gray-500">
              &copy; 2026 BKPSDM Kabupaten Buleleng. All Rights Reserved.
            </div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Sampaikan Pengaduan Anda</h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
            Sampaikan keluhan, saran, atau laporan terkait pelayanan BKPSDM. Identitas Anda tidak akan diminta maupun disimpan.
          </p>
        </div>

        <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <Info className="text-warning-500 shrink-0 mt-0.5" size={20} />
          <p className="text-sm text-gray-800">
            Setelah dikirim, Anda akan menerima <strong className="font-semibold">kode tiket</strong> untuk memeriksa status dan melihat balasan dari admin. Simpan kode tiket Anda — <strong className="font-semibold">kode tidak dapat dipulihkan jika hilang.</strong>
          </p>
        </div>

        <Card className="rounded-2xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm text-gray-700 mb-1.5">Kategori Pengaduan <span className="text-danger-500">*</span></label>
              <select
                value={kategoriId} onChange={(e) => setKategoriId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-1 focus:ring-primary-700 focus:border-primary-700 text-gray-700 bg-white text-sm focus:outline-none"
              >
                <option value="">-- Pilih Kategori --</option>
                {kategoriList?.map((k: any) => <option key={k.id} value={k.id}>{k.nama_kategori || k.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1.5">Isi Pengaduan <span className="text-danger-500">*</span></label>
              <textarea
                rows={6} value={isiPengaduan} onChange={(e) => setIsiPengaduan(e.target.value)}
                placeholder="Jelaskan secara rinci keluhan/laporan Anda..."
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-primary-700 focus:border-primary-700 text-gray-700 resize-none text-sm focus:outline-none"
              />
              <div className="flex justify-between mt-1.5 text-xs text-gray-500">
                <span>Minimal 20 karakter</span>
                <span>{isiPengaduan.length} karakter</span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1.5">Lampiran Pendukung <span className="text-gray-400">(opsional)</span></label>
              <div 
                onClick={() => fileInputRef.current?.click()} 
                className={`w-full border rounded-lg px-4 py-2.5 flex items-center gap-2 cursor-pointer hover:bg-gray-50 transition-colors bg-white ${
                  fileError ? 'border-danger-500 bg-danger-50' : 'border-gray-300'
                }`}
              >
                <Paperclip className={fileError ? 'text-danger-500' : 'text-gray-400'} size={18} />
                <span className={`text-sm truncate ${fileError ? 'text-danger-600' : 'text-gray-400'}`}>
                  {lampiran ? lampiran.name : 'Nama file lampiran, contoh: bukti-foto.jpg'}
                </span>
              </div>
              
              {fileError && <p className="mt-1.5 text-xs text-danger-600 font-medium">{fileError}</p>}
              {!fileError && <p className="mt-1.5 text-xs text-gray-500">Format didukung: PDF, JPG, PNG (maks. 2 MB).</p>}
              
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={isChecked} onChange={(e) => setIsChecked(e.target.checked)} className="mt-1 w-4 h-4 text-primary-700 rounded border-gray-300 focus:ring-primary-700" />
                <span className="text-sm text-gray-600 leading-relaxed">Saya memahami bahwa pengaduan ini bersifat <strong className="font-semibold text-gray-800">anonim</strong>.</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Batal
              </Button>
              
              {/* 👇 TOMBOL KIRIM DIMODIFIKASI DI SINI 👇 */}
              <Button 
                type="submit" 
                variant="primary" 
                isLoading={isLoading} 
                disabled={!!fileError} 
              >
                Kirim Pengaduan
              </Button>
              
            </div>
          </form>
        </Card>

        {isSuccessModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm p-4 sm:p-6">
            <div className="flex min-h-full items-center justify-center">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl p-6 sm:p-8 text-center relative animate-in fade-in zoom-in duration-300">
                
                <div className="w-16 h-16 bg-success-100 text-success-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Pengaduan Berhasil Dikirim</h3>
                <p className="text-gray-500 text-sm mb-6">Terima kasih atas laporan Anda. Pengaduan akan segera ditindaklanjuti oleh admin BKPSDM.</p>
                
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 mb-5 bg-gray-50/50">
                  <p className="text-sm text-gray-500 mb-2">Kode Tiket Anda</p>
                  <span className="text-2xl font-mono font-bold tracking-widest text-primary-700 block mb-3">{kodeTiket}</span>
                  <div className="flex justify-center gap-3">
                    <button 
                      onClick={copyToClipboard} 
                      className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                    >
                      {isCopied ? <CheckCircle2 size={16} className="text-success-500" /> : <Copy size={16} />}
                      Salin Kode
                    </button>
                    <button 
                      onClick={downloadImage} 
                      disabled={isDownloading}
                      className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-700 border border-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-800 transition-colors shadow-sm disabled:opacity-50"
                    >
                      {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                      {isDownloading ? "Proses..." : "Unduh E-Ticket"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-left">
                  <div className="bg-danger-50 border border-danger-100 rounded-lg p-4 h-full">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="text-danger-500 shrink-0 mt-0.5" size={20} />
                      <div>
                        <p className="text-sm font-semibold text-danger-700 mb-1">Penting — Simpan Kode Ini</p>
                        <p className="text-sm text-danger-600 leading-relaxed">
                          Karena pengaduan bersifat anonim, sistem tidak menyimpan identitas Anda. <strong>Kode tiket ini satu-satunya cara</strong> untuk memeriksa status dan melihat balasan dari admin. Kode <strong>tidak dapat dipulihkan</strong> jika hilang.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-primary-50 border border-primary-100 rounded-lg p-4 h-full">
                    <p className="text-sm font-semibold text-primary-700 mb-2">Langkah Selanjutnya</p>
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
                    className="mt-1 w-4 h-4 text-primary-700 rounded focus:ring-primary-700" 
                  />
                  <span className="text-sm text-gray-700">
                    Saya mengerti dan menyimpan kode tiket ini. Saya sadar bahwa kode tiket <strong>TIDAK DAPAT DIPULIHKAN</strong> jika hilang karena pengaduan ini bersifat anonim.
                  </span>
                </label>

                <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                  <button 
                    onClick={() => handleNavigasi('/pengaduan/cek')} 
                    disabled={!isConfirmed} 
                    className="flex-1 px-4 py-2.5 bg-primary-700 text-white rounded-lg font-medium hover:bg-primary-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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