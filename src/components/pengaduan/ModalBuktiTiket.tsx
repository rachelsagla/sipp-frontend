"use client";
import { useState, useRef } from "react";
import * as htmlToImage from "html-to-image";
import toast from "react-hot-toast";
import { Copy, Download, CheckCircle2, ShieldCheck } from "lucide-react";

export default function ModalBuktiTiket({ 
  isOpen, 
  onClose, 
  kodeTiket, 
  tanggal, 
  kategori 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  kodeTiket: string;
  tanggal: string;
  kategori: string;
}) {
  const [isChecked, setIsChecked] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const kartuRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(kodeTiket);
    toast.success("Kode tiket berhasil disalin!");
  };

  const handleDownload = async () => {
    if (!kartuRef.current) return;
    setIsDownloading(true);
    const tid = toast.loading("Menyiapkan gambar...");

    try {
      // Sedikit delay agar rendering font/logo sempurna
      await new Promise((resolve) => setTimeout(resolve, 100));

      const dataUrl = await htmlToImage.toPng(kartuRef.current, {
        quality: 1,
        pixelRatio: 2, // Biar gambarnya HD (tajam)
        backgroundColor: "#ffffff",
      });

      const link = document.createElement("a");
      link.download = `Bukti-Pengaduan-${kodeTiket}.png`;
      link.href = dataUrl;
      link.click();
      
      toast.success("Gambar berhasil diunduh", { id: tid });
    } catch (err) {
      toast.error("Gagal mengunduh gambar", { id: tid });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden flex flex-col animate-fadeIn">
        
        {/* DESAIN KARTU TIKET YANG AKAN DI-DOWNLOAD */}
        <div className="p-6 overflow-y-auto">
          <div 
            ref={kartuRef} 
            className="bg-white border-2 border-blue-600 rounded-xl p-6 relative overflow-hidden"
          >
            {/* Ornamen Background */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-0"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <h2 className="text-xl font-bold text-blue-800 tracking-widest uppercase">SIPP BKPSDM</h2>
              <p className="text-xs text-gray-500 mb-4">Kabupaten Buleleng</p>

              <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider mb-6 uppercase">
                Bukti Pengaduan Masyarakat
              </div>

              <p className="text-sm text-gray-600 mb-1">Kode Tiket Anda:</p>
              <div className="bg-gray-100 border border-gray-300 border-dashed rounded-lg p-4 w-full mb-4">
                <h1 className="text-2xl font-black text-gray-900 tracking-widest font-mono">
                  {kodeTiket}
                </h1>
              </div>

              <div className="w-full text-left text-xs text-gray-600 space-y-2 bg-gray-50 p-3 rounded-lg">
                <div className="flex justify-between">
                  <span className="font-semibold">Tanggal</span>
                  <span>{tanggal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Kategori</span>
                  <span className="text-right max-w-[150px] truncate">{kategori}</span>
                </div>
              </div>

              <p className="mt-5 text-[10px] text-gray-400 leading-tight">
                Simpan gambar ini baik-baik. Kode tiket bersifat rahasia dan TIDAK DAPAT dipulihkan jika hilang. Gunakan kode ini untuk mengecek status pengaduan Anda.
              </p>
            </div>
          </div>
        </div>

        {/* AREA TOMBOL & VALIDASI */}
        <div className="bg-gray-50 p-5 border-t border-gray-100">
          <div className="flex gap-3 mb-5">
            <button 
              onClick={handleCopy}
              className="flex-1 bg-white border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-gray-100"
            >
              <Copy size={16} /> Salin Kode
            </button>
            <button 
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50"
            >
              <Download size={16} /> {isDownloading ? "Menyiapkan..." : "Unduh Gambar"}
            </button>
          </div>

          <label className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg cursor-pointer mb-4">
            <input 
              type="checkbox" 
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
              className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-xs text-amber-800 leading-relaxed font-medium">
              Saya sudah menyimpan atau mencatat kode tiket ini. Saya mengerti kode ini <strong>tidak dapat dipulihkan</strong> jika hilang.
            </span>
          </label>

          <button
            onClick={onClose}
            disabled={!isChecked}
            className="w-full py-3 rounded-xl font-bold text-sm transition-all bg-gray-200 text-gray-400 disabled:cursor-not-allowed enabled:bg-gray-900 enabled:text-white enabled:hover:bg-gray-800"
          >
            {isChecked ? "Tutup Halaman" : "Centang Persetujuan Dulu"}
          </button>
        </div>
      </div>
    </div>
  );
}