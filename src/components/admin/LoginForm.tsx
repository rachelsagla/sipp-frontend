'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { loginApi } from '@/lib/api/auth';
import { Mail, Lock, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (countdown > 0) return;

    setIsLoading(true);
    setError('');

    try {
      const data = await loginApi(email, password);
    
      localStorage.removeItem('sipp_token');
      localStorage.removeItem('sipp_user');

      localStorage.setItem('sipp_token', data.token);
      localStorage.setItem('sipp_user', JSON.stringify(data.user));

      login(data.token);
      
      try {
        await useAuthStore.getState().fetchUser();
      } catch (fetchErr) {
        console.warn("Gagal fetch user, lanjut redirect", fetchErr);
      }
      
      toast.success(`Selamat datang, ${data.user.name}!`);
      
      if (data.user.role === 'operator') {
        router.push('/operator/pengaduan');
      } else if (data.user.role === 'admin' || data.user.role === 'superadmin') {
        router.push('/admin/dashboard'); 
      } else {
        router.push('/');
      }

    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 422) {
        setError('Email atau password salah.');
        toast.error('Email atau password salah.');
      } else if (status === 403) {
        setError(message || 'Akun tidak aktif. Hubungi Super Admin.');
        toast.error(message || 'Akun tidak aktif.');
      } else if (status === 429) {
        setCountdown(60);
        setError(''); 
        toast.error('Terlalu banyak percobaan login.');
      } else {
        setError(message || 'Terjadi kesalahan pada server.');
        toast.error('Gagal login.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white p-8 rounded-xl shadow-sm border border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {countdown > 0 && (
          <div className="p-3 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5">
            <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Terlalu Banyak Percobaan</span>
              <span className="text-red-700">
                Akun terkunci sementara. Silakan coba lagi dalam <strong className="text-red-900">{countdown} detik</strong>.
              </span>
            </div>
          </div>
        )}

        {error && countdown === 0 && (
          <div className="p-3 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2">
            <AlertCircle size={16} className="text-red-600 shrink-0" /> 
            {error}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              disabled={countdown > 0}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed outline-none transition-colors"
              placeholder="admin@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kata Sandi</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'} 
              required value={password} onChange={(e) => setPassword(e.target.value)}
              disabled={countdown > 0}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed outline-none transition-colors"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="flex justify-end mt-1">
          <Link 
            href="/auth/forgot-password" 
            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
          >
            Lupa Password?
          </Link>
        </div>

        <button
          type="submit" 
          disabled={isLoading || countdown > 0}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm transition flex justify-center items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Masuk'}
          {countdown > 0 && `(Tunggu ${countdown}s)`}
        </button>
      </form>
    </div>
  );
}