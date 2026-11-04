'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Ticket } from 'lucide-react';

export default function PengaduanSayaPage() {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    // Membaca dari localStorage sesuai Poin 3.1.A
    const saved = JSON.parse(localStorage.getItem('sipp_pengaduan') || '[]');
    setHistory(saved.reverse()); // Urutkan dari yang terbaru
  }, []);

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 min-h-screen">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Pengaduan Saya</h1>
        <p className="text-gray-500">Daftar kode tiket pengaduan yang pernah Anda kirim dari perangkat ini.</p>
      </div>

      {history.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-300 text-center">
          <Ticket className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-bold text-gray-700 mb-2">Belum Ada Riwayat</h3>
          <p className="text-gray-500 mb-6">Anda belum pernah mengirim pengaduan dari browser ini.</p>
          <Link href="/pengaduan/buat" className="px-6 py-2.5 bg-[#1d4ed8] text-white rounded-lg font-medium hover:bg-[#1e40af] transition-colors">
            Buat Pengaduan Baru
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item, index) => (
            <div key={index} className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div>
                <p className="text-sm text-gray-500 mb-1">Kode Tiket:</p>
                <p className="text-xl font-mono font-bold text-[#1d4ed8]">{item?.kode_tiket}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {/* PERBAIKAN: toLocaleDateString diganti jadi toLocaleString */}
                  Dikirim pada: {item?.tanggal ? new Date(item.tanggal).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }) : '-'}
                </p>
              </div>
              <Link 
                href="/pengaduan/cek" 
                className="flex items-center gap-2 px-5 py-2.5 border border-[#1d4ed8] text-[#1d4ed8] font-semibold rounded-lg hover:bg-blue-50 text-sm whitespace-nowrap transition-colors"
              >
                <Search size={16} /> Cek Status
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}