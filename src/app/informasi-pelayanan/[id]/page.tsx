'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Info, CheckCircle2, FolderOpen, FileText, Download, Clock } from 'lucide-react';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import api from '@/lib/axios'; 

function DetailLayananContent() {
  const params = useParams();
  const [layanan, setLayanan] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    
    api.get(`/public/layanan/${params.id}`)
      .then((res) => {
        const detail = res?.data?.data || res?.data || null;
        setLayanan(detail);
      })
      .catch((err) => {
        console.error("Gagal memuat detail layanan:", err);
      })
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center font-medium">Memuat data...</div>;
  if (!layanan) return <div className="min-h-screen bg-slate-50 flex items-center justify-center font-medium">Layanan tidak ditemukan atau masih berstatus draft.</div>;

  // 👇 MAPPING SESUAI API DOCS 👇
  // 1. Deskripsi & Isi
  const teksPenjelasan = layanan?.isi || 'Belum ada penjelasan lengkap.';
  
  // 2. Syarat (Array of strings)
  const listPersyaratan = Array.isArray(layanan?.syarat) ? layanan.syarat : [];
  
  // 3. Dokumen (Array of objects)
  const listDokumen = Array.isArray(layanan?.dokumen) ? layanan.dokumen : [];

  return (
    <div className="container mx-auto max-w-4xl pt-8 px-4 pb-12">
      <Link href="/informasi-pelayanan" className="inline-flex items-center gap-2 text-blue-600 font-medium mb-6 hover:underline">
        <ArrowLeft size={18} /> Kembali ke Daftar Layanan
      </Link>

      {/* HERO SECTION */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight break-words">
          {layanan?.judul}
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed break-words">
          {layanan?.deskripsi}
        </p>
        
        {layanan?.estimasi_waktu && (
          <div className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-white border border-gray-200 rounded-full shadow-sm text-gray-700 font-medium">
            <Clock size={18} className="text-blue-500" />
            Estimasi waktu: <span className="text-blue-700 font-bold">{layanan.estimasi_waktu}</span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* CARD 1: PENJELASAN (Menggunakan field `isi`) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Info size={22} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Penjelasan Lengkap</h2>
          </div>
          <div className="text-gray-600 leading-relaxed space-y-4 break-words whitespace-pre-line">
            {teksPenjelasan}
          </div>
        </div>

        {/* CARD 2: PERSYARATAN  */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <CheckCircle2 size={22} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Persyaratan</h2>
          </div>

          {listPersyaratan.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {listPersyaratan.map((syarat: string, index: number) => (
                <div key={index} className="flex items-start gap-4 bg-gray-50/80 p-4 rounded-xl border border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <span className="text-gray-700 font-medium text-sm break-words">{syarat}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic text-sm">Tidak ada persyaratan khusus.</p>
          )}
        </div>

        {/* CARD 3: DOKUMEN (Menggunakan `download_url`) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <FolderOpen size={22} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Dokumen Pendukung</h2>
            </div>
            <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">
              {listDokumen.length} file
            </span>
          </div>

          {listDokumen.length > 0 ? (
            <div className="space-y-4">
              {listDokumen.map((doc: any, index: number) => (
                <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                  <div className="flex items-center gap-4 mb-4 sm:mb-0">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                      <FileText size={24} className="text-gray-500" />
                    </div>
                    <div>
                      <span className="inline-block bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded mb-1 uppercase tracking-wider">
                        {doc?.jenis || 'FILE'}
                      </span>
                      <h3 className="font-bold text-gray-900 break-words">{doc?.nama_file}</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {doc?.jumlah_unduhan || 0} kali diunduh
                      </p>
                    </div>
                  </div>
                  
                  {/* 👇 Menggunakan `download_url` & tag <a> biasa sesuai aturan BREAKING CHANGES API 👇 */}
                  <a 
                    href={doc?.download_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors shrink-0"
                  >
                    <Download size={18} /> Unduh
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <FolderOpen size={32} className="mx-auto text-gray-400 mb-2" />
              <p className="text-gray-500 italic text-sm">Belum ada dokumen terlampir.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DetailLayananPage() {
  return (
    <>
      <TopBar />
      <Header />
      <main className="min-h-screen bg-slate-50">
        <Suspense fallback={<div className="text-center py-20 font-medium">Memuat halaman...</div>}>
          <DetailLayananContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}