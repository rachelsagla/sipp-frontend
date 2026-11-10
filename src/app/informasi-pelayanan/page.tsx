'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getLayananPublik, getKategoriPublik } from '@/lib/api/layananPublik';
import { Search, FileText, ChevronRight, Clock } from 'lucide-react';

import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Skeleton from '@/components/ui/Skeleton';

export default function InformasiPelayananPublikPage() {
  const [layanan, setLayanan] = useState<any[]>([]);
  const [kategori, setKategori] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('');

  useEffect(() => {
    getKategoriPublik().then((res) => setKategori(Array.isArray(res) ? res : res?.data || [])).catch(console.error);
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    let isMounted = true;
    const fetchLayanan = async () => {
      setLoading(true);
      try {
        const data = await getLayananPublik({ search: debouncedSearch, kategori_id: selectedKategori });
        if (isMounted) setLayanan(Array.isArray(data) ? data : data?.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLayanan();
    return () => { isMounted = false; };
  }, [debouncedSearch, selectedKategori]);

  return (
    <>
      <TopBar />
      <Header />
      
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Informasi Pelayanan</h1>
            <p className="text-gray-600">Temukan informasi dan layanan administrasi kepegawaian dengan cepat dan transparan.</p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search size={20} className="absolute left-4 top-3.5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Cari layanan berdasarkan judul atau deskripsi..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 shadow-sm outline-none"
              />
            </div>
            <select 
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-700"
            >
              <option value="">Semua Kategori</option>
              {kategori?.map((k: any) => (
                <option key={k?.id} value={k?.id}>{k?.nama_kategori}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 flex items-start gap-4">
                  <Skeleton className="w-12 h-12 shrink-0" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : layanan.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {layanan.map((item) => (
                <Link 
                  href={`/informasi-pelayanan/${item?.id}`} 
                  key={item?.id}
                  // 👇 PERBAIKAN LAYOUT: items-center, overflow-hidden, dan min-w-0 👇
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition group flex items-center gap-4 overflow-hidden"
                >
                  <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText size={24} />
                  </div>
                  
                  {/* 👇 min-w-0 mencegah teks panjang merusak layout 👇 */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition truncate">
                      {item?.judul}
                    </h3>
                    {/* 👇 break-words & line-clamp-2 membuat teks "ttttt" turun ke bawah dengan rapi 👇 */}
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2 break-words">
                      {item?.deskripsi}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock size={14} /> {item?.estimasi_waktu || '-'}
                      </span>
                    </div>
                  </div>
                  
                  <ChevronRight className="text-gray-300 group-hover:text-blue-600 transition shrink-0" size={20} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <p className="text-gray-500 font-medium">Tidak ada layanan yang cocok dengan pencarian Anda.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}