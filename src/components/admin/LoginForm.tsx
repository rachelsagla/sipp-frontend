'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { loginApi } from '@/lib/api/auth';
import { CreditCard, Lock, Loader2, AlertCircle, Eye, EyeOff, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const NIP_REGEX = /^[0-9]{18}$/;

export default function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const [nip, setNip] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [nipError, setNipError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleNipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 18);
    setNip(val);
    setNipError(val.length > 0 && !NIP_REGEX.test(val) ? 'NIP harus 18 digit angka' : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (countdown > 0) return;
    if (!NIP_REGEX.test(nip)) {
      setNipError('NIP harus 18 digit angka');
      toast.error('NIP harus 18 digit angka');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const data = await loginApi(nip, password);

      localStorage.removeItem('sipp_token');
      localStorage.removeItem('sipp_user');
      localStorage.setItem('sipp_token', data.token);
      if (data.user) localStorage.setItem('sipp_user', JSON.stringify(data.user));

      const mustChange =
        data.must_change_password === true ||
        data.user?.must_change_password === true;

      login(data.token, mustChange);

      try {
        await useAuthStore.getState().fetchUser();
      } catch (fetchErr) {
        console.warn('Gagal fetch user, lanjut redirect', fetchErr);
      }

      if (mustChange) {
        toast('Anda wajib ganti password sebelum melanjutkan.', { icon: '' });
        const target =
          data.user?.role === 'operator'
            ? '/operator/change-password'
            : '/admin/change-password';
        router.push(target);
        return;
      }

      toast.success(`Selamat datang, ${data.user?.name ?? 'Pengguna'}!`);

      if (data.user?.role === 'operator') router.push('/operator/pengaduan');
      else if (data.user?.role === 'admin' || data.user?.role === 'superadmin')
        router.push('/admin/dashboard');
      else router.push('/');
    } catch (err: any) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;

      if (status === 422) {
        setError('NIP atau password salah.');
        toast.error('NIP atau password salah.');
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
                Akun terkunci sementara. Coba lagi dalam{' '}
                <strong className="text-red-900">{countdown} detik</strong>.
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
          <label className="block text-sm font-medium text-gray-700 mb-1">NIP</label>
          <div className="relative">
            <CreditCard size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              inputMode="numeric"
              required
              value={nip}
              onChange={handleNipChange}
              maxLength={18}
              disabled={countdown > 0}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed outline-none transition-colors ${
                nipError ? 'border-red-400' : 'border-gray-300'
              }`}
              placeholder="198001012005011001"
              autoComplete="username"
            />
          </div>
          {nipError && <p className="text-xs text-red-600 mt-1">{nipError}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kata Sandi</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={countdown > 0}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed outline-none transition-colors"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Default akun baru: 8 digit terakhir NIP.
          </p>
        </div>

        <div className="flex items-start gap-2 text-xs text-gray-600 bg-blue-50/60 border border-blue-100 rounded-lg p-2.5">
          <HelpCircle size={14} className="text-blue-600 shrink-0 mt-0.5" />
          <span>
            Lupa password? Hubungi <strong>Superadmin</strong> untuk reset.
          </span>
        </div>

        <button
          type="submit"
          disabled={isLoading || countdown > 0}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm transition flex justify-center items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Masuk'}
          {countdown > 0 && ` (Tunggu ${countdown}s)`}
        </button>
      </form>
    </div>
  );
}