'use client';

import { useState } from 'react';
import { Search, FileText, Clock, CheckCircle2 } from 'lucide-react';

export default function LacakPilKB() {
  const [noRegistrasi, setNoRegistrasi] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noRegistrasi.trim()) {
      alert('Masukkan No. Registrasi Berkas terlebih dahulu');
      return;
    }
    // TODO: Integrasi ke backend
    alert(`Mencari berkas: ${noRegistrasi}`);
  };

  const statistik = [
    {
      icon: FileText,
      label: 'Total Berkas Masuk',
      value: 5,
      bgColor: 'bg-blue-800',
    },
    {
      icon: Clock,
      label: 'Dalam Verifikasi',
      value: 2,
      bgColor: 'bg-blue-600',
    },
    {
      icon: CheckCircle2,
      label: 'Selesai & SK Terbit',
      value: 2,
      bgColor: 'bg-blue-400',
    },
  ];

  return (
    <section className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          Lacak Berkas PILKB
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Cek status berkas kepegawaian Anda menggunakan Nomor Registrasi
          Berkas.
        </p>
      </div>

      {/* Search Box */}
      <form
        onSubmit={handleSearch}
        className="max-w-3xl mx-auto mb-8 bg-white rounded-xl shadow-sm border border-gray-100 p-2 flex flex-col sm:flex-row gap-2"
      >
    <input
      type="text"
      value={noRegistrasi}
      onChange={(e) => setNoRegistrasi(e.target.value)}
      placeholder="Masukkan No. Registrasi Berkas (contoh: REG-2026-0001)"
      className="flex-1 px-4 py-2.5 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
    />
    <button
      type="submit"
      className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition text-sm"
    >
      <Search size={16} />
      Lacak Berkas
    </button>
</form>
      {/* 3 Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {statistik.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4"
            >
              <div
                className={`w-12 h-12 rounded-xl ${item.bgColor} flex items-center justify-center shrink-0`}
              >
                <Icon size={22} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">{item.label}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}