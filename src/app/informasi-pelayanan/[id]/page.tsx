import Link from 'next/link';
import { getDetailLayanan } from '@/lib/api/layananPublik';
import { ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import TombolDownload from '@/components/beranda/TombolDownload';
import { notFound } from 'next/navigation';

export const instant = false; // <-- TAMBAHKAN BARIS INI

export default async function DetailLayananPage({ params }: { params: { id: string } }) {
  let layanan;
  
  try {
    // Data diambil di server, jadi halaman langsung tampil utuh\
    const resolvedParams = await params;
    layanan = await getDetailLayanan(resolvedParams.id);
  } catch (error) {
    notFound();
  }

  return (
    <>
      <TopBar />
      <Header />

      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <Link href="/informasi-pelayanan" className="inline-flex items-center gap-2 text-blue-600 font-medium mb-6 hover:underline">
            <ArrowLeft size={16} /> Kembali ke Daftar Layanan
          </Link>

          <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
            <div className="border-b pb-6 mb-6">
              <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-4 inline-block">
                {layanan.kategori?.nama_kategori || 'Umum'}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{layanan.judul}</h1>
              <p className="text-gray-600 line-clamp break-words ">{layanan.deskripsi}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <div>
                  <h3 className="font-bold text-lg text-gray-900 mb-3">Penjelasan Layanan</h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line  line-clamp break-words">{layanan.isi}</p>
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900 mb-3 ">Persyaratan</h3>
                  <ul className="space-y-2">
                    {layanan.syarat?.map((s: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-gray-700">
                        <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                  <p className="text-sm font-medium text-blue-800 mb-1">Estimasi Waktu</p>
                  <p className="text-2xl font-bold text-blue-900">{layanan.estimasi_waktu}</p>
                </div>

                <div className="bg-white border rounded-xl p-5 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText size={18} /> Dokumen Unduhan
                  </h3>
                  <div className="space-y-3">
                    {layanan.dokumen?.length > 0 ? (
                      layanan.dokumen.map((doc: any) => (
                        <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{doc.jenis}</p>
                            <p className="text-xs text-gray-500">{doc.nama_file}</p>
                          </div>
                          <TombolDownload dokumenId={doc.id} namaFile={doc.nama_file} />
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 italic">Belum ada dokumen terlampir.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}