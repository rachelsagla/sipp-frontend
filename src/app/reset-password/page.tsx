'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
// 👇 Pastikan Eye dan EyeOff di-import
import { KeyRound, Loader2, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { resetPassword } from '@/lib/api/auth';

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 👇 State untuk mengatur mata (hide/unhide)
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password.length < 8) return toast.error('Password minimal 8 karakter');
    if (password !== confirm) return toast.error('Konfirmasi password tidak cocok');

    setIsLoading(true);
    try {
      await resetPassword({ token, email, password, password_confirmation: confirm });
      toast.success('Password berhasil diubah! Silakan login kembali.');
      router.push('/admin/login');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal mereset password. Token mungkin sudah kedaluwarsa.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="text-center text-red-500 font-medium">
        Link tidak valid atau sudah kedaluwarsa.
        <br />
        <Link href="/auth/forgot-password" className="text-blue-600 hover:underline mt-4 inline-block">
          Minta Link Baru
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 👇 INPUT PASSWORD BARU DENGAN IKON MATA */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Password Baru</label>
        <div className="relative">
          <input 
            type={showPassword ? 'text' : 'password'} 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Minimal 8 karakter" 
            className="w-full px-4 py-2.5 pr-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      
      {/* 👇 INPUT ULANGI PASSWORD DENGAN IKON MATA */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Ulangi Password Baru</label>
        <div className="relative">
          <input 
            type={showConfirm ? 'text' : 'password'} 
            required 
            value={confirm} 
            onChange={(e) => setConfirm(e.target.value)} 
            placeholder="Ketik ulang password baru" 
            className="w-full px-4 py-2.5 pr-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" 
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isLoading} 
        className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Simpan Password Baru'}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">
        
        <Link 
          href="/admin/login" 
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors mb-8"
        >
          <ArrowLeft size={16} /> Kembali ke Login
        </Link>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <KeyRound size={28} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Buat Password Baru</h1>
          <p className="text-sm text-gray-500 mt-2">Silakan buat password baru yang aman untuk akun Anda.</p>
        </div>

        <Suspense fallback={<div className="text-center text-gray-500">Memuat...</div>}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  );
}