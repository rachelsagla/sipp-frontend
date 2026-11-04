'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MessageSquare, LogOut, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore'; // TAMBAHAN IMPORT

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user); // AMBIL DATA USER

  const handleLogout = () => {
    localStorage.removeItem('sipp_token');
    localStorage.removeItem('sipp_user');
    toast.success('Berhasil keluar');
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex">
      {/* SIDEBAR KIRI */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-10">
        <div className="p-6 flex items-center gap-3 border-b border-gray-100">
          <img src="/logo-placeholder.svg" alt="Logo" className="w-10 h-10" />
          <div>
            <h1 className="font-bold text-[#005b9f] leading-tight text-lg">SIPP BKPSDM</h1>
            <p className="text-xs text-gray-500">Operator</p>
          </div>
        </div>
        
        <div className="flex-1 py-4 px-3 space-y-1">
          <Link
            href="/operator/pengaduan"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith('/operator/pengaduan') ? 'bg-[#0088cc] text-white' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <MessageSquare size={18} /> Pengaduan
          </Link>
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <User size={16} />
            </div>
            <div>
              {/* 👇 PERBAIKAN: Nama Operator Dinamis 👇 */}
              <p className="text-sm font-bold text-gray-800">{user?.name || 'Operator'}</p>
              <p className="text-xs text-[#0088cc] font-medium">Operator</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-600 font-medium px-2 py-2 hover:bg-red-50 w-full rounded-lg transition-colors">
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="flex-1 ml-64 flex flex-col">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-10">
          <h2 className="text-lg font-bold text-gray-800">Kelola Pengaduan</h2>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
                {/* 👇 PERBAIKAN: Nama & Email Operator Dinamis 👇 */}
                <p className="text-sm font-bold text-gray-800">{user?.name || 'Operator'}</p>
                <p className="text-xs text-gray-500">{user?.email || '-'}</p>
             </div>
             <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-md">Operator</span>
          </div>
        </header>

        <main className="p-6 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}