'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { loginApi } from '@/lib/api/auth';
import { Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // 1. Tembak API Backend (Login)
      const data = await loginApi(email, password);
    
      localStorage.removeItem('sipp_token');
      localStorage.removeItem('sipp_user');

      localStorage.setItem('sipp_token', data.token);
      localStorage.setItem('sipp_user', JSON.stringify(data.user));

      login(data.token);
      
      // 5. Validasi Token (Sekarang Axios pasti mengirim token yang baru karena sudah ada di localStorage)
      try {
        await useAuthStore.getState().fetchUser();
      } catch (fetchErr) {
        console.warn("Gagal fetch user, tapi lanjut redirect", fetchErr);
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
      const message = err.response?.data?.message || 'Email atau password salah.';
      setError(message);
      toast.error('Gagal login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="admin@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kata Sandi</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit" disabled={isLoading}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm transition flex justify-center"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Masuk'}
        </button>
      </form>
    </div>
  );
}