// src/components/auth/ChangePasswordForm.tsx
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

  const renderInput = (
    label: string, 
    value: string, 
    onChange: (val: string) => void, 
    show: boolean, 
    setShow: (val: boolean) => void, 
    errorKey: string, 
    placeholder: string,
    autoComplete: string
  ) => {
    const hasError = fieldErrors[errorKey];

    return (
      <div className="relative mb-8 group">
        <label className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2">
          {label}
        </label>
        <div className="relative">
          <input
            type={show ? 'text' : 'password'}
            required
            value={value}
            onChange={(e) => onChange(e.target.value)}
            autoComplete={autoComplete}
            className={`w-full bg-transparent px-0 py-2 text-gray-900 font-medium text-base placeholder-gray-300 outline-none border-b-2 transition-colors duration-200 ${
              hasError 
                ? 'border-danger-500 focus:border-danger-500' 
                : 'border-gray-200 focus:border-primary-600 hover:border-gray-300'
            }`}
            placeholder={placeholder}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-0 bottom-3 text-gray-400 hover:text-primary-600 transition-colors focus:outline-none"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {hasError && (
          <p className="text-[11px] text-danger-600 font-medium mt-1.5 absolute -bottom-5">
            {hasError}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {forceMode && (
        <div className="mb-8 p-4 bg-warning-50/50 border-l-4 border-l-warning-500 rounded-r-lg flex items-start gap-3">
          <AlertCircle size={18} className="text-warning-600 shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 leading-relaxed">
            Demi keamanan, Anda <strong className="text-warning-700">wajib mengganti password</strong> sebelum dapat mengakses halaman lain.
          </p>
        </div>
      )}

      {renderInput(
        'Password Saat Ini',
        currentPassword,
        setCurrentPassword,
        showCurrent,
        setShowCurrent,
        'current_password',
        'Masukkan password saat ini...',
        'current-password'
      )}

      {renderInput(
        'Password Baru',
        newPassword,
        setNewPassword,
        showNew,
        setShowNew,
        'password',
        'Minimal 8 karakter...',
        'new-password'
      )}

      {renderInput(
        'Konfirmasi Password Baru',
        confirmPassword,
        setConfirmPassword,
        showConfirm,
        setShowConfirm,
        'password_confirmation',
        'Ketik ulang password baru...',
        'new-password'
      )}

      <div className="pt-6 mt-4 border-t border-gray-100">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-primary-700/20 disabled:opacity-70 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98]"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Simpan Password Baru'}
        </button>
      </div>
    </form>
  );
}