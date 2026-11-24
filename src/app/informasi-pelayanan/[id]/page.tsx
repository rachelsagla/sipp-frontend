// src/app/informasi-pelayanan/[id]/page.tsx
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Info, CheckCircle2, FolderOpen, FileText, Clock } from 'lucide-react';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import api from '@/lib/axios'; 
import DownloadButton from '@/components/ui/DownloadButton';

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

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center font-medium text-gray-500">Memuat data...</div>;
  if (!layanan) return <div className="min-h-screen bg-background flex items-center justify-center font-medium text-gray-500">Layanan tidak ditemukan.</div>;

  const teksPenjelasan = layanan?.isi || 'Belum ada penjelasan lengkap.';
  const listPersyaratan = Array.isArray(layanan?.syarat) ? layanan.syarat : [];
  const listDokumen = Array.isArray(layanan?.dokumen) ? layanan.dokumen : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl pt-10 px-4 pb-24">
        
        <Link 
          href="/informasi-pelayanan" 
          className="group inline-flex items-center gap-2 px-5 py-2.5 mb-8 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:text-primary-600 hover:border-primary-300 hover:shadow-sm transition-all duration-300"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform duration-300" /> 
          Kembali ke Daftar Layanan
        </Link>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-slide-in">
          
          <div className="p-8 md:p-10 border-b border-gray-100">
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-4 leading-tight tracking-tight">
              {layanan?.judul}
            </h1>
            <p className="text-base text-gray-600 leading-relaxed">
              {layanan?.deskripsi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 bg-gray-50/50">
            <div className="p-6 flex items-center gap-4">
              <div className="p-3 bg-primary-100 text-primary-600 rounded-xl shrink-0">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Estimasi Waktu</p>
                <p className="text-base font-bold text-gray-900">{layanan?.estimasi_waktu || 'Fleksibel'}</p>
              </div>
            </div>
            
            <div className="p-6 flex items-center gap-4">
              <div className="p-3 bg-success-100 text-success-600 rounded-xl shrink-0">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Persyaratan</p>
                <p className="text-base font-bold text-gray-900">{listPersyaratan.length} Syarat</p>
              </div>
            </div>

            <div className="p-6 flex items-center gap-4">
              <div className="p-3 bg-primary-50 text-primary-700 rounded-xl shrink-0">
                <FolderOpen size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Dokumen</p>
                <p className="text-base font-bold text-gray-900">{listDokumen.length} File</p>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-10 space-y-10">
            
            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 pb-3 border-b border-gray-100">
                <Info size={20} className="text-primary-500" /> Tentang Layanan
              </h2>
              <div className="text-gray-600 leading-relaxed text-[15px] whitespace-pre-line">
                {teksPenjelasan}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 pb-3 border-b border-gray-100">
                <CheckCircle2 size={20} className="text-success-500" /> Dokumen Persyaratan
              </h2>
              {listPersyaratan.length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {listPersyaratan.map((syarat: string, index: number) => (
                    <li key={index} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white border border-gray-200 text-gray-500 text-xs font-bold shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <span className="text-sm text-gray-700 font-medium leading-relaxed">{syarat}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm italic">Tidak ada persyaratan khusus.</p>
              )}
            </section>

            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 pb-3 border-b border-gray-100">
                <FolderOpen size={20} className="text-primary-600" /> Unduh Dokumen
              </h2>
              <div className="space-y-3">
                {listDokumen.length > 0 ? (
                  listDokumen.map((doc: any, index: number) => (
                    <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-primary-300 transition-colors gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText size={20} className="text-gray-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-800 text-sm truncate" title={doc?.nama_file}>
                            {doc?.nama_file}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">{doc?.jumlah_unduhan || 0} kali diunduh</p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        <DownloadButton href={doc?.download_url} label="Unduh" />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-sm text-gray-500 py-6 italic">Belum ada dokumen terlampir.</p>
                )}
              </div>
            </section>

          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in {
          animation: slideIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default function DetailLayananPage() {
  return (
    <>
      <TopBar />
      <Header />
      <main className="bg-background">
        <Suspense fallback={<div className="text-center py-20 font-medium">Memuat halaman...</div>}>
          <DetailLayananContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}