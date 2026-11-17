'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { cekStatusPengaduan } from '@/lib/api/pengaduan';
import DetailPengaduanPublik from './DetailPengaduanPublik';


const TICKET_REGEX = /^PGD-\d{8}-[A-Z0-9]{4}$/;

export default function CekStatusPengaduan() {
  const [kodeTiket, setKodeTiket] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dataPengaduan, setDataPengaduan] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleCek = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKode = kodeTiket.trim().toUpperCase();

    if (!cleanKode) {
      return toast.error('Masukkan kode tiket terlebih dahulu.');
    }

    //  Validasi format kode tiket sebelum ke API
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

  const handleReset = () => {
    setDataPengaduan(null);
    setKodeTiket('');
    setHasSearched(false);
  };

  return (
    <div className="w-full pt-6 pb-12">
      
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
          onRefresh={() => handleCek(new Event('submit') as any)} 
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