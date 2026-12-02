// src/app/informasi-pelayanan/[id]/page.tsx
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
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

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center font-medium text-gray-500 px-4 text-center">Memuat data...</div>;
  if (!layanan) return <div className="min-h-screen bg-background flex items-center justify-center font-medium text-gray-500 px-4 text-center">Layanan tidak ditemukan.</div>;

  const teksPenjelasan = layanan?.isi || 'Belum ada penjelasan lengkap.';
  const listPersyaratan = Array.isArray(layanan?.syarat) ? layanan.syarat : [];
  const listDokumen = Array.isArray(layanan?.dokumen) ? layanan.dokumen : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <Link
          href="/informasi-pelayanan"
          className="group inline-flex items-center gap-2 px-5 py-2.5 mb-6 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:text-primary-600 hover:border-primary-300 hover:shadow-sm transition-all duration-300"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform duration-300" />
          Kembali ke Daftar Layanan
        </Link>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-slide-in">

          {/* GARIS AKSEN ATAS */}
          <div className="h-1.5 w-full bg-primary-600"></div>

          <div className="relative px-6 md:px-12 pt-10 pb-8 text-center">
            <div className="mx-auto w-16 h-16 bg-white rounded-full shadow-sm border border-gray-100 overflow-hidden">
              <Image 
                src="/logo-bkpsdm.png" 
                alt="Logo BKPSDM" 
                width={64} 
                height={64} 
                className="w-full h-full object-contain p-1.5"
              />
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mt-5 mb-3 leading-tight tracking-tight break-words">
              {layanan?.judul}
            </h1>
            <p className="text-base text-gray-600 leading-relaxed max-w-2xl mx-auto break-words">
              {layanan?.deskripsi}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 max-w-full">
                <Clock size={16} className="text-primary-600" /> {layanan?.estimasi_waktu || 'Fleksibel'}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 max-w-full">
                <CheckCircle2 size={16} className="text-primary-600" /> {listPersyaratan.length} Syarat
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 max-w-full">
                <FolderOpen size={16} className="text-primary-600" /> {listDokumen.length} File
              </span>
            </div>
          </div>

          <div className="border-t border-gray-100 p-6 md:p-12 space-y-10">

            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 pb-3 border-b border-gray-100">
                <Info size={20} className="text-primary-600" /> Tentang Layanan
              </h2>
              <div className="text-gray-600 leading-relaxed text-[15px] whitespace-pre-line break-words">
                {teksPenjelasan}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 pb-3 border-b border-gray-100">
                <CheckCircle2 size={20} className="text-primary-600" /> Dokumen Persyaratan
              </h2>
              {listPersyaratan.length > 0 ? (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {listPersyaratan.map((syarat: string, index: number) => (
                    <li key={index} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <span className="min-w-0 break-words text-sm text-gray-700 font-medium leading-relaxed">{syarat}</span>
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
                    <div key={index} className="group relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between p-4 pl-5 bg-white rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all duration-300 gap-4">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300"></div>

                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                          <FileText size={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-800 text-sm break-words" title={doc?.nama_file}>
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
                  <p className="text-center text-sm text-gray-500 py-8 italic">Belum ada dokumen terlampir.</p>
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
        <Suspense fallback={<div className="text-center py-20 px-4 font-medium">Memuat halaman...</div>}>
          <DetailLayananContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
