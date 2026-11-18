'use client';

import { useState } from 'react'; 
import { User, ShieldCheck, CreditCard, Briefcase, Badge } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'profil' | 'password'>('profil');
  
  const { user } = useAuthStore();

  if (!user) return null;

  const bidangName = user.bidang?.nama_bidang || (user.bidang_id ? 'Terikat Bidang' : '-');

  return (
    <div className="-mt-8 px-6 pb-6 max-w-7xl mx-auto space-y-6 relative">
    <div className="mb-6"></div>
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan Akun</h1>
        <p className="text-sm text-gray-500 mt-1">Lihat informasi profil dan kelola keamanan akun Anda.</p>
      </div>
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50/50 scrollbar-hide">
          <button
            onClick={() => setActiveTab('profil')}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'profil'
                ? 'text-[#005b9f] border-b-2 border-[#005b9f] bg-white'
                : 'text-gray-500 hover:text-[#1d4ed8] border-b-2 border-transparent'
            }`}
          >
            <User size={18} className={activeTab === 'profil' ? 'text-[#005b9f]' : 'text-gray-400'} />
            Informasi Profil
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'password'
                ? 'text-[#005b9f] border-b-2 border-[#005b9f] bg-white'
                : 'text-gray-500 hover:text-[#1d4ed8] border-b-2 border-transparent'
            }`}
          >
            <ShieldCheck size={18} className={activeTab === 'password' ? 'text-[#005b9f]' : 'text-gray-400'} />
            Keamanan Password
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'profil' && (
            <div className="space-y-5 max-w-2xl">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-3">
                <div className="p-2 bg-blue-50 text-[#005b9f] rounded-lg">
                  <User size={20} />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Informasi Profil</h2>
              </div>

              <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                Nama, NIP, Role, dan Bidang hanya dapat diubah oleh <strong>Superadmin</strong> melalui menu Manajemen Akun.
                Untuk mengubah password, buka tab <strong>Keamanan Password</strong>.
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <User size={16} className="text-gray-400" /> Nama Lengkap
                </label>
                <input
                  type="text"
                  value={user.name || ''}
                  readOnly
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-700 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <CreditCard size={16} className="text-gray-400" /> NIP
                </label>
                <input
                  type="text"
                  value={user.nip || '-'}
                  readOnly
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-700 cursor-not-allowed font-mono"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <Badge size={16} className="text-gray-400" /> Role
                </label>
                <input
                  type="text"
                  value={user.role}
                  readOnly
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-700 cursor-not-allowed capitalize"
                />
              </div>

              {user.role === 'operator' && (
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                    <Briefcase size={16} className="text-gray-400" /> Bidang
                  </label>
                  <input
                    type="text"
                    value={bidangName}
                    readOnly
                    disabled
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-700 cursor-not-allowed"
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'password' && (
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <ShieldCheck size={20} />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Keamanan Password</h2>
              </div>
              <ChangePasswordForm redirectTo="/admin/profile" forceMode={false} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}