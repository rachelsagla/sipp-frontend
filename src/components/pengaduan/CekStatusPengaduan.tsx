'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Loader2, Ticket, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { cekStatusPengaduan } from '@/lib/api/pengaduan';
import DetailPengaduanPublik from './DetailPengaduanPublik';

const TICKET_REGEX = /^PGD-\d{8}-[A-Z0-9]{4}$/;

export default function CekStatusPengaduan() {
  const [kodeTiket, setKodeTiket] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dataPengaduan, setDataPengaduan] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // STATE UNTUK BANNER LOCALSTORAGE
  const [savedTiket, setSavedTiket] = useState<any[]>([]);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    // Baca tiket dari localStorage pas halaman dibuka
    const localData = localStorage.getItem('sipp_pengaduan');
    if (localData) {
      try {
        setSavedTiket(JSON.parse(localData));
      } catch (e) {
        console.error('Gagal membaca tiket tersimpan', e);
      }
    }
  }, []);

  // Fungsi pencarian utama yang menerima parameter string
  const fetchStatus = async (kode: string) => {
    const cleanKode = kode.trim().toUpperCase();

    if (!cleanKode) {
      return toast.error('Masukkan kode tiket terlebih dahulu.');
    }

    if (!TICKET_REGEX.test(cleanKode)) {
      return toast.error('Format kode tiket tidak valid. Harus PGD-YYYYMMDD-XXXX.');
    }

    setIsLoading(true);
    setHasSearched(true);
    setDataPengaduan(null);
    
    try {
      const res = await cekStatusPengaduan(cleanKode);
      const result = res?.data || res;
      setDataPengaduan(result);
      toast.success('Pengaduan ditemukan.');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Kode tiket tidak ditemukan atau tidak valid.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCek = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStatus(kodeTiket);
  };

  const handleReset = () => {
    setDataPengaduan(null);
    setKodeTiket('');
    setHasSearched(false);
  };

  // Fungsi saat tiket di banner diklik
  const handleClickBannerTiket = (kode: string) => {
    setKodeTiket(kode); // Isi input
    fetchStatus(kode); // Langsung cari
  };

  return (
    <div className="w-full pt-6 pb-12">
      
      {/* BANNER PENGINGAT TIKET */}
      {savedTiket.length > 0 && showBanner && (
        <div className="mb-8 bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-start gap-3 w-full">
            <div className="bg-blue-100 p-2 rounded-full text-blue-600 shrink-0">
              <Ticket size={24} />
            </div>
            <div className="w-full">
              <h3 className="font-bold text-blue-900 mb-1">Kamu punya {savedTiket.length} tiket tersimpan di browser ini</h3>
              <p className="text-sm text-blue-700 mb-3">Klik salah satu kode tiket di bawah untuk langsung mengecek statusnya:</p>
              
              <div className="flex flex-wrap gap-2">
                {savedTiket.map((t, i) => (
                  <button 
                    key={i}
                    onClick={() => handleClickBannerTiket(t.kode_tiket)}
                    className="bg-white border border-blue-300 px-3 py-1.5 rounded-md text-xs font-mono font-bold text-blue-700 hover:bg-blue-100 hover:border-blue-400 transition shadow-sm"
                  >
                    {t.kode_tiket}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => setShowBanner(false)}
            className="text-blue-400 hover:text-blue-600 absolute top-3 right-3 md:static md:self-start"
            title="Tutup pengingat"
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Header Section */}
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d4ed8] mb-4">
          Cek Status Pengaduan
        </h1>
        <p className="text-gray-500 mx-auto text-sm sm:text-base">
          Masukkan kode tiket untuk melihat status, balasan, dan berinteraksi dengan operator.
        </p>
      </div>

      {/* Search Card Section */}
      <div className="w-full bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] border border-gray-100 p-6 sm:p-8 mb-8">
        <form onSubmit={handleCek}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Kode Tiket
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Contoh: PGD-20261116-A1B2"
              value={kodeTiket}
              onChange={(e) => setKodeTiket(e.target.value.toUpperCase())}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] uppercase font-mono text-gray-700 text-sm bg-gray-50/50"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-[#1d4ed8] text-white rounded-xl font-medium hover:bg-[#1e40af] transition-colors disabled:opacity-70 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={18} />}
              Cek Status
            </button>
          </div>
        </form>
      </div>

      {/* Result / Empty State Section */}
      {dataPengaduan ? (
        <DetailPengaduanPublik 
          data={dataPengaduan} 
          onRefresh={() => fetchStatus(kodeTiket)} // Perbaikan: Panggil fetchStatus dengan kode saat ini
          onReset={handleReset} 
        />
      ) : (
        hasSearched === false && (
          <div className="w-full bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] border border-gray-100 p-12 text-center flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center text-[#1d4ed8] mb-6">
              <Search size={40} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Belum ada kode tiket?
            </h3>
            <p className="text-gray-500 mb-6 text-sm">
              Kirim pengaduan terlebih dahulu.
            </p>
            <Link
              href="/pengaduan/buat"
              className="px-6 py-2.5 border border-[#1d4ed8] text-sm font-semibold rounded-xl text-[#1d4ed8] bg-white hover:bg-blue-50 transition-colors"
            >
              Buat Pengaduan Baru
            </Link>
          </div>
        )
      )}

    </div>
  );
}