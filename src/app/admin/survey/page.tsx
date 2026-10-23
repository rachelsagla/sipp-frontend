'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, FileText, Calendar, Users } from 'lucide-react';
import { getPeriodeSurvei } from '@/lib/api/survei';
import toast from 'react-hot-toast';

interface PeriodeSurvei {
  id: string;
  nama: string;
  tahun: number;
  triwulan: number;
  tanggal_mulai: string;
  tanggal_selesai: string;
  status: string;
  jumlah_responden: number;
  jumlah_pertanyaan: number;
}

export default function SurveiAdminPage() {
  const [periode, setPeriode] = useState<PeriodeSurvei[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPeriodeSurvei()
      .then((res) => setPeriode(res))
      .catch((err) => {
        console.error(err);
        toast.error('Gagal mengambil data periode survei');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Memuat data survei...</div>;
  }

  return (
    <div>
      {/* Header & Tombol Aksi */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Kelola Survei</h2>
          <p className="text-sm text-gray-500">Daftar periode dan hasil survei kepuasan.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input type="text" placeholder="Cari periode..." className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <button 
            onClick={() => toast.success('Fitur tambah periode akan segera hadir!')}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            <Plus size={16} /> Tambah Periode
          </button>
        </div>
      </div>

      {/* Tabel Data Periode */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
              <tr>
                <th className="px-6 py-4">Nama Periode</th>
                <th className="px-6 py-4">Tanggal Pelaksanaan</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Responden</th>
                <th className="px-6 py-4">Pertanyaan</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {periode.length > 0 ? (
                periode.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{item.nama}</p>
                      <p className="text-xs text-gray-500">ID: {item.id}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        {item.tanggal_mulai} <span className="text-gray-400">s/d</span> {item.tanggal_selesai}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                        item.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Users size={16} className="text-blue-500" />
                        {item.jumlah_responden} Orang
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-700">
                        <FileText size={16} className="text-amber-500" />
                        {item.jumlah_pertanyaan} Butir
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => toast.success(`Membuka detail ${item.nama}`)}
                        className="text-blue-600 font-semibold text-xs hover:underline"
                      >
                        Lihat Detail
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Belum ada periode survei.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}