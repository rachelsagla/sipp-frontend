import Link from 'next/link';
import LoginForm from '@/components/admin/LoginForm';
import { ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4">
      {/* Header Logo & Judul */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8 text-center">
        <img src="/logo-placeholder.svg" alt="Logo" className="w-16 h-16 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Masuk Admin SIPP</h2>
        <p className="mt-1 text-sm text-gray-600">BKPSDM Kabupaten Buleleng</p>
      </div>

      {/* Memanggil Komponen Form */}
      <LoginForm />

      {/* Tombol Kembali */}
      <div className="mt-6 text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600">
          <ArrowLeft size={16} /> Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}