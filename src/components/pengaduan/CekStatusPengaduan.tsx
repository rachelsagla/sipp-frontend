'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Loader2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { cekStatusPengaduan } from '@/lib/api/pengaduan';
import DetailPengaduanPublik from './DetailPengaduanPublik';

export default function CekStatusPengaduan() {
  const [kodeTiket, setKodeTiket] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dataPengaduan, setDataPengaduan] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleCek = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeTiket.trim()) {
      return toast.error('Masukkan kode tiket terlebih dahulu.');
    }

    setIsLoading(true);
    setHasSearched(true);
    setDataPengaduan(null);
    
    try {
      const res = await cekStatusPengaduan(kodeTiket.trim());
      const result = res?.data || res;
      setDataPengaduan(result);
      toast.success('Pengaduan ditemukan.');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Kode tiket tidak ditemukan atau tidak valid.');
    } finally {
      setIsLoading(false);
    }
  };

  // FUNGSI UNTUK TOMBOL "CEK KODE LAIN" (Sesuai Prototype)
  const handleReset = () => {
    setDataPengaduan(null);
    setKodeTiket('');
    setHasSearched(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 sm:py-12 px-4">
      
      {/* 1. Badge & Header Section */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-[#1d4ed8] rounded-full text-sm font-medium mb-6 border border-blue-200">
          <ShieldCheck size={16} />
          <span>Layanan Pengaduan Resmi</span>
        </div>
        
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d4ed8] mb-4">
          Cek Status Pengaduan
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Masukkan kode tiket untuk melihat status, balasan, dan berinteraksi dengan operator.
        </p>
      </div>

      {/* 2. Search Card Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-8">
        <form onSubmit={handleCek}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Kode Tiket
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Contoh: PG-20261001-A1B2"
              value={kodeTiket}
              onChange={(e) => setKodeTiket(e.target.value)}
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] uppercase font-mono text-gray-700 text-sm"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-[#1d4ed8] text-white rounded-lg font-medium hover:bg-[#1e40af] transition-colors disabled:opacity-70 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={18} />}
              Cek Status
            </button>
          </div>
        </form>
      </div>

      {/* 3. Result / Empty State Section */}
      {dataPengaduan ? (
        <DetailPengaduanPublik 
          data={dataPengaduan} 
          onRefresh={() => handleCek(new Event('submit') as any)} // Untuk refresh chat
          onReset={handleReset} // Untuk tombol "Cek Kode Lain"
        />
      ) : (
        hasSearched === false && (
          <div className="bg-white rounded-xl shadow-sm border border-dashed border-gray-300 p-12 text-center flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-[#1d4ed8] mb-6">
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
              className="px-6 py-2.5 border border-[#1d4ed8] text-sm font-semibold rounded-lg text-[#1d4ed8] bg-white hover:bg-blue-50 transition-colors"
            >
              Buat Pengaduan Baru
            </Link>
          </div>
        )
      )}

    </div>
  );
}