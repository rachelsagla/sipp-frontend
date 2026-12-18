// src/app/informasi-pelayanan/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getLayananPublik, getKategoriPublik } from '@/lib/api/layananPublik';
import { Search, ChevronRight, SlidersHorizontal, ArrowRight, Clock } from 'lucide-react';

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
    const q = new URLSearchParams(window.location.search).get('search');
    if (q) {
      setSearchTerm(q);
      setDebouncedSearch(q);
    }
  }, []);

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

      <main className="min-h-screen bg-white">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* HEADER SECTION + SEARCH & FILTER */}
          <section className="rounded-2xl bg-primary-700 text-white px-6 py-8 sm:px-8 md:px-12 md:py-12 mb-10 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="max-w-xl">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-4">
                  Informasi Pelayanan
                </h1>
                <p className="text-white/80 text-base leading-relaxed">
                  Temukan panduan, persyaratan, dan alur layanan kepegawaian dengan mudah dan cepat.
                </p>
              </div>

              {!loading && (
                <div className="hidden md:block text-right shrink-0">
                  <p className="text-6xl font-extrabold leading-none tabular-nums">{layanan.length}</p>
                  <p className="text-sm text-white/70 mt-2">layanan ditemukan</p>
                </div>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-3 mt-8">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari layanan berdasarkan judul..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-transparent bg-white text-gray-900 placeholder:text-gray-400 focus:ring-4 focus:ring-primary-100 outline-none transition-all text-base sm:text-sm"
                />
              </div>

              <div className="relative w-full md:w-64">
                <SlidersHorizontal size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={selectedKategori}
                  onChange={(e) => setSelectedKategori(e.target.value)}
                  className="w-full pl-10 pr-10 py-3.5 rounded-xl border border-transparent bg-white text-gray-900 focus:ring-4 focus:ring-primary-100 outline-none transition-all text-base sm:text-sm appearance-none cursor-pointer font-medium"
                >
                  <option value="">Semua Kategori</option>
                  {kategori?.map((k: any) => (
                    <option key={k?.id} value={k?.id}>{k?.nama_kategori}</option>
                  ))}
                </select>
                <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 rotate-90 pointer-events-none" />
              </div>
            </div>
          </section>

          {/* KONTEN */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-full h-[400px]">
                  <Skeleton className="w-full h-full rounded-2xl" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 mb-6 animate-fade-in">
                <button
                  onClick={() => setSelectedKategori('')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${selectedKategori === '' ? 'bg-primary-700 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 hover:border-gray-300 border border-gray-200'}`}
                >
                  Semua
                </button>
                {kategori?.slice(0, 5).map((k: any) => (
                  <button
                    key={k.id}
                    onClick={() => setSelectedKategori(k.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${selectedKategori === k.id ? 'bg-primary-700 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 hover:border-gray-300 border border-gray-200'}`}
                  >
                    {k.nama_kategori}
                  </button>
                ))}
              </div>

              {layanan.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                  {layanan.map((item) => (
                    <Link 
                      href={`/informasi-pelayanan/${item?.id}`} 
                      key={item?.id}
                      className="flex flex-col w-full h-full min-h-[400px] relative rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden"
                    >
                      {/* Garis Aksen Kiri */}
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300 z-20"></div>
                      
                      {/* Gradien Halus Saat Hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-primary-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"></div>

                      <div className="relative h-28 w-full shrink-0 bg-slate-800 z-10">
                        <Image 
                          src="/card-photos.jpeg" 
                          alt="Gedung BKPSDM" 
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 340px"
                          className="object-cover blur-[2px] scale-105 opacity-70 group-hover:scale-110 transition-transform duration-500" 
                        />
                        <div className="absolute inset-0 bg-slate-900/30"></div>
                      </div>

                      <div className="absolute top-[84px] left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md border-[3px] border-white z-20 group-hover:scale-110 transition-transform overflow-hidden">
                        <Image 
                          src="/logo-bkpsdm.png" 
                          alt="Logo BKPSDM" 
                          width={48} 
                          height={48} 
                          className="w-full h-full object-contain p-1"
                        />
                      </div>

                      <div className="relative pt-10 px-6 pb-6 flex flex-col flex-1 z-10">
                        <h3 className="text-[18px] font-bold text-gray-900 mb-2 line-clamp-2 break-words leading-snug group-hover:text-primary-600 transition-colors text-center">
                          {item?.judul}
                        </h3>
                        
                        <p className="text-[13px] text-gray-500 text-left leading-relaxed line-clamp-5 break-words mb-4 flex-1">
                          {item?.deskripsi}
                        </p>

                        <div className="mt-auto pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-primary-600 font-bold text-sm">
                            <span>Lihat Detail</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 shrink-0">
                            <Clock size={14} />
                            <span>{item?.estimasi_waktu || 'Fleksibel'}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center text-center px-6 py-16 bg-white rounded-2xl border border-dashed border-gray-300 max-w-xl mx-auto animate-fade-in">
                  <div className="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-4">
                    <Search size={24} />
                  </div>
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
