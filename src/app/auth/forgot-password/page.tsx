'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { forgotPassword } from '@/lib/api/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await forgotPassword(email);
      setIsSuccess(true);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Terjadi kesalahan. Coba lagi nanti.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">
        
        {/* Tombol Kembali */}
        <Link 
          href="/admin/login" 
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors mb-8"
        >
          <ArrowLeft size={16} /> Kembali ke Login
        </Link>

        {!isSuccess ? (
          <>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Lupa Password?</h1>
              <p className="text-sm text-gray-500 mt-2">
                Jangan khawatir. Masukkan alamat email yang terdaftar dan kami akan mengirimkan tautan untuk mereset kata sandi Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Mengirim...
                  </>
                ) : (
                  'Kirim Link Reset'
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={40} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Periksa Email Anda</h1>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Kami telah mengirimkan tautan reset password ke <br />
              <strong className="text-gray-800">{email}</strong>
            </p>
            
            <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-lg text-sm text-gray-600 mb-6 text-left">
              <p className="font-medium text-blue-600 mb-1">Tidak menerima email?</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Periksa folder <strong>Spam</strong> atau <strong>Junk</strong> Anda.</li>
                <li>Pastikan alamat email sudah benar.</li>
                <li>Tunggu beberapa menit, lalu coba lagi.</li>
              </ul>
            </div>

            <button
              onClick={() => {
                setIsSuccess(false);
                setEmail('');
              }}
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Kirim ulang ke email lain
            </button>
          </div>
        )}
      </div>
    </div>
  );
}