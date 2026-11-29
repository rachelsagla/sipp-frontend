// src/components/admin/LoginForm.tsx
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
      
      localStorage.setItem('sipp_token', data?.token ?? '');
      if (data?.user) localStorage.setItem('sipp_user', JSON.stringify(data.user));

      const mustChange = 
        data?.must_change_password === true || 
        data?.user?.must_change_password === true;

      login(data?.token ?? '', mustChange);

      try {
        await useAuthStore.getState().fetchUser();
      } catch (fetchErr) {
        console.warn('Gagal fetch user, lanjut redirect', fetchErr);
      }

      if (mustChange) {
        toast('Anda wajib ganti password sebelum melanjutkan.', { icon: '⚠️' });
        const target = data?.user?.role === 'operator' ? '/operator/wajib-ganti-password' : '/admin/change-password';
        router.push(target);
        return;
      }

      toast.success(`Selamat datang, ${data?.user?.name ?? 'Pengguna'}!`);

      if (data?.user?.role === 'operator') router.push('/operator/pengaduan');
      else if (data?.user?.role === 'admin' || data?.user?.role === 'superadmin') router.push('/admin/dashboard');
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
    <form onSubmit={handleSubmit} className="space-y-5">
      {countdown > 0 && (
        <div className="p-4 text-sm text-danger-800 rounded-2xl bg-danger-50 border border-danger-200 flex items-start gap-3">
          <AlertCircle size={20} className="text-danger-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-danger-900 mb-1">Akses ditolak </span>
            <span className="text-danger-700">Coba lagi dalam <strong className="text-danger-900">{countdown} detik</strong>.</span>
          </div>
        </div>
      )}

      {error && countdown === 0 && (
        <div className="p-3.5 text-sm text-danger-800 rounded-xl bg-danger-50 border border-danger-200 flex items-center gap-2.5">
          <AlertCircle size={18} className="text-danger-500 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Input NIP */}
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5 tracking-wide">NIP</label>
        <div className="relative group">
          <CreditCard size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
          <input
            type="text"
            inputMode="numeric"
            required
            value={nip}
            onChange={handleNipChange}
            maxLength={18}
            disabled={countdown > 0}
            className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border rounded-lg focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-base font-normal text-slate-900 placeholder-slate-400 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed outline-none transition-all ${
              nipError ? 'border-danger-400 focus:border-danger-500 focus:ring-danger-500' : 'border-slate-300'
            }`}
            placeholder="198001012005011001"
            autoComplete="username"
          />
        </div>
        {nipError && <p className="text-xs text-danger-500 font-medium mt-1.5">{nipError}</p>}
      </div>

      {/* Input Password */}
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5 tracking-wide">KATA SANDI</label>
        <div className="relative group">
          <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={countdown > 0}
            className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-base font-normal text-slate-900 placeholder-slate-400 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed outline-none transition-all"
            placeholder="••••••••"
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-600 transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <p className="text-xs text-slate-500 font-medium mt-2">
          Default akun baru: 8 digit terakhir NIP.
        </p>
      </div>

      {/* Info Lupa Password - DIPERLEBAR */}
      <div className="flex w-full">
        <div className="flex items-start gap-2 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 w-full">
          <HelpCircle size={16} className="text-slate-400 shrink-0 mt-0.5" />
          <span>
            Lupa password? Hubungi <strong className="text-slate-800">Superadmin</strong> untuk melakukan reset.
          </span>
        </div>
      </div>

      {/* Tombol Submit */}
      <button
        type="submit"
        disabled={isLoading || countdown > 0}
        className="w-full mt-2 py-3.5 bg-primary-700 hover:bg-primary-800 text-white font-semibold text-base rounded-lg transition-colors flex justify-center items-center gap-2 disabled:bg-slate-300 disabled:cursor-not-allowed"
      >
        {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Masuk ke Dashboard'}
        {countdown > 0 && ` (Tunggu ${countdown}s)`}
      </button>
    </form>
  );
}