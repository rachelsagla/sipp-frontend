'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { changePassword } from '@/lib/api/auth';
import { useAuthStore } from '@/store/authStore';

interface Props {
  redirectTo: string;
  forceMode?: boolean;
}

export default function ChangePasswordForm({ redirectTo, forceMode = false }: Props) {
  const router = useRouter();
  const setMustChangePassword = useAuthStore((s) => s.setMustChangePassword);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!currentPassword) errs.current_password = 'Password saat ini wajib diisi.';
    if (newPassword.length < 8) errs.password = 'Password baru minimal 8 karakter.';
    if (newPassword.length > 100) errs.password = 'Password baru maksimal 100 karakter.';
    if (newPassword && newPassword === currentPassword)
      errs.password = 'Password baru tidak boleh sama dengan password lama.';
    if (newPassword !== confirmPassword)
      errs.password_confirmation = 'Konfirmasi password tidak cocok.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !validate()) return;

    setIsLoading(true);
    try {
      await changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      toast.success('Password berhasil diubah.');
      setMustChangePassword(false);
      router.replace(redirectTo);
    } catch (err: any) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      if (status === 422 && data?.errors) {
        const map: Record<string, string> = {};
        Object.keys(data.errors).forEach((k) => {
          map[k] = Array.isArray(data.errors[k]) ? data.errors[k][0] : String(data.errors[k]);
        });
        setFieldErrors(map);
        toast.error(data?.message || 'Validasi gagal.');
      } else if (status === 429) {
        toast.error('Terlalu banyak percobaan. Coba lagi nanti.');
      } else if (status === 401) {
        toast.error('Sesi berakhir. Silakan login ulang.');
        router.replace('/admin/login');
      } else {
        toast.error(data?.message || 'Gagal mengubah password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {forceMode && (
        <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
          <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            Anda <strong>wajib mengganti password</strong> sebelum dapat mengakses halaman lain.
          </span>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Password Saat Ini</label>
        <div className="relative">
          <KeyRound size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type={showCurrent ? 'text' : 'password'}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            className={`w-full pl-10 pr-10 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
              fieldErrors.current_password ? 'border-red-400' : 'border-gray-300'
            }`}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowCurrent((v) => !v)}
            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
          >
            {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {fieldErrors.current_password && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.current_password}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Password Baru</label>
        <div className="relative">
          <input
            type={showNew ? 'text' : 'password'}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            className={`w-full px-4 pr-10 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
              fieldErrors.password ? 'border-red-400' : 'border-gray-300'
            }`}
            placeholder="Minimal 8 karakter"
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
          >
            {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {fieldErrors.password && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.password}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password Baru</label>
        <div className="relative">
          <input
            type={showConfirm ? 'text' : 'password'}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            className={`w-full px-4 pr-10 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
              fieldErrors.password_confirmation ? 'border-red-400' : 'border-gray-300'
            }`}
            placeholder="Ketik ulang password baru"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {fieldErrors.password_confirmation && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.password_confirmation}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium text-sm transition disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Simpan Password Baru'}
      </button>
    </form>
  );
}