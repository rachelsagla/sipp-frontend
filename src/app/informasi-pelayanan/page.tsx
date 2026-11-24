// src/app/informasi-pelayanan/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getLayananPublik, getKategoriPublik } from '@/lib/api/layananPublik';
import { Search, FileText, ChevronRight, Clock, SlidersHorizontal } from 'lucide-react';

import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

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
      
      <main className="min-h-screen bg-white py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          
          {/* HEADER SECTION */}
          <div className="text-center mb-12 max-w-2xl mx-auto">
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight mb-3">
              Informasi Pelayanan
            </h1>
            <p className="text-gray-500 text-sm leading-relaxed">
              Temukan panduan, persyaratan, dan alur layanan kepegawaian dengan mudah dan cepat.
            </p>
          </div>

          {/* SEARCH & FILTER */}
          <div className="flex flex-col md:flex-row gap-3 mb-8 max-w-3xl mx-auto">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Cari layanan berdasarkan judul..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-full border border-gray-200 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm shadow-sm"
              />
            </div>
            
            <div className="relative w-full md:w-60">
              <SlidersHorizontal size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <select 
                value={selectedKategori}
                onChange={(e) => setSelectedKategori(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-full border border-gray-200 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm appearance-none cursor-pointer shadow-sm font-medium"
              >
                <option value="">Semua Kategori</option>
                {kategori?.map((k: any) => (
                  <option key={k?.id} value={k?.id}>{k?.nama_kategori}</option>
                ))}
              </select>
              <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 rotate-90 pointer-events-none" />
            </div>
          </div>

          {/* KONTEN */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-12">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gray-200 animate-pulse shrink-0"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-3/4 bg-gray-200 rounded-md animate-pulse"></div>
                    <div className="h-4 w-full bg-gray-200 rounded-md animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap justify-center gap-2 mb-10 max-w-3xl mx-auto animate-fade-in">
                <button 
                  onClick={() => setSelectedKategori('')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${selectedKategori === '' ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-200'}`}
                >
                  Semua
                </button>
                {kategori?.slice(0, 5).map((k: any) => (
                  <button 
                    key={k.id}
                    onClick={() => setSelectedKategori(k.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${selectedKategori === k.id ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-200'}`}
                  >
                    {k.nama_kategori}
                  </button>
                ))}
              </div>

              {layanan.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {layanan.map((item) => (
                    <Link 
                      href={`/informasi-pelayanan/${item?.id}`} 
                      key={item?.id}
                      className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-5"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                        <FileText size={22} strokeWidth={2} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base text-gray-900 group-hover:text-primary-700 transition-colors truncate mb-1">
                          {item?.judul}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed mb-3">
                          {item?.deskripsi}
                        </p>
                        
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 bg-gray-50 px-2.5 py-1 rounded-md w-fit">
                          <Clock size={14} />
                          <span>{item?.estimasi_waktu || 'Fleksibel'}</span>
                        </div>
                      </div>

                      <div className="shrink-0 mt-3 text-gray-300 group-hover:text-primary-600 group-hover:translate-x-1 transition-all duration-300">
                        <ChevronRight size={20} strokeWidth={2.5} />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300 max-w-xl mx-auto animate-fade-in">
                  <h3 className="text-base font-bold text-gray-900 mb-1">Layanan tidak ditemukan</h3>
                  <p className="text-gray-500 text-sm">Coba gunakan kata kunci lain atau ubah filter kategori.</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </>
  );
}