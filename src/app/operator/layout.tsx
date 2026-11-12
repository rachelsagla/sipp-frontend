'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MessageSquare, LogOut, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  
  const [user, setUser] = useState<any>(null);

  // Logika asli kamu (TIDAK DIUBAH)
  useEffect(() => {
    const rawData = localStorage.getItem('sipp_user') || localStorage.getItem('user');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        const actualUser = parsed?.data?.user || parsed?.user || parsed;
        setUser(actualUser);
      } catch (e) {
        console.error('Gagal baca user');
      }
    }
  }, []);

  // Logika asli kamu (TIDAK DIUBAH)
  const handleLogout = () => {
    localStorage.clear(); 
    toast.success('Berhasil keluar');
    router.push('/admin/login');
  };

  // Logika asli kamu (TIDAK DIUBAH)
  const displayName = user?.name || user?.nama || 'Memuat...';
  const displayBidang = user?.bidang?.nama_bidang || user?.role || 'Operator';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      {/* SIDEBAR KIRI (Tampilan disesuaikan dengan Admin) */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-20">
        
        {/* LOGO AREA */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <Link href="/operator/pengaduan" className="flex items-center gap-3">
            <img src="/logo-placeholder.svg" alt="Logo" className="w-8 h-8" />
            <div>
              <h1 className="font-bold text-gray-900 leading-tight">SIPP Operator</h1>
              <p className="text-[10px] text-gray-500">BKPSDM Buleleng</p>
            </div>
          </Link>
        </div>
        
        {/* MENU LIST */}
        <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          <Link
            href="/operator/pengaduan"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith('/operator/pengaduan') 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <MessageSquare size={18} /> 
            Pengaduan
          </Link>
        </div>

        {/* PROFIL & LOGOUT (Tampilan disesuaikan dengan Admin) */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">{displayName}</p>
              <p className="text-xs text-gray-500 truncate">{displayBidang}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="flex items-center justify-center gap-2 text-sm text-red-600 font-medium px-4 py-2 hover:bg-red-50 w-full rounded-lg transition-colors border border-red-100"
          >
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        
        {/* TOPBAR (Tampilan disesuaikan dengan Admin) */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="font-semibold text-gray-800">SIPP Operator</span>
            <span>/</span>
            <span>Pengaduan</span>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-800">{displayName}</p>
                <p className="text-xs text-gray-500">{user?.email || '-'}</p>
             </div>
             {/* BADGE (Disesuaikan warnanya seperti Admin) */}
             <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-md border border-blue-100">
                {displayBidang}
             </span>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}