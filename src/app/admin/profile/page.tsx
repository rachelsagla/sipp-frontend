'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Eye, EyeOff, Loader2, Save, ShieldCheck } from 'lucide-react';
import { getProfile, updateProfile, changePassword } from '@/lib/api/auth';
import { useAuthStore } from '@/store/authStore';

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profil' | 'password'>('profil');
  
  // State Data Profil
  const [profileData, setProfileData] = useState({ name: '', email: '' });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // State Data Password
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: ''
  });
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // State Show/Hide Password
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { fetchUser } = useAuthStore(); 

  useEffect(() => {
    getProfile()
      .then((res) => {
        setProfileData({ name: res.name || '', email: res.email || '' });
      })
      .catch(() => toast.error('Gagal memuat profil'))
      .finally(() => setIsLoading(false));
  }, []);

    const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const payload = { 
        name: profileData.name.trim(), 
        email: profileData.email.toLowerCase().trim() 
      };
      
      const res = await updateProfile(payload);
      toast.success(res?.message || 'Profil berhasil diperbarui');
      
      // 1. Ambil data user terbaru dari response API
      const updatedUser = res?.data;

      if (updatedUser) {
        // 2. Langsung perbarui Zustand (biar Header & Sidebar langsung berubah TANPA refresh)
        useAuthStore.setState({ user: updatedUser });

        // 3. Perbarui LocalStorage (biar kalau di-refresh browser, namanya tetap baru)
        localStorage.setItem('sipp_user', JSON.stringify(updatedUser));
      }
      
    } catch (error: any) {
      toast.error(error?.response?.data?.errors?.email?.[0] || 'Gagal menyimpan profil');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.password.length < 8) {
      return toast.error('Password baru minimal 8 karakter');
    }
    if (passwordData.password !== passwordData.password_confirmation) {
      return toast.error('Konfirmasi password tidak cocok');
    }
    if (passwordData.password === passwordData.current_password) {
      return toast.error('Password baru tidak boleh sama dengan password lama');
    }

    setIsSavingPassword(true);
    try {
      const res = await changePassword(passwordData);
      toast.success(res?.message || 'Password berhasil diubah');
      setPasswordData({ current_password: '', password: '', password_confirmation: '' });
    } catch (error: any) {
      const errMsg = error?.response?.data?.errors?.current_password?.[0] 
                  || error?.response?.data?.message 
                  || 'Gagal mengubah password';
      toast.error(errMsg);
    } finally {
      setIsSavingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#005b9f]" />
        <p>Memuat profil...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan Akun</h1>
        <p className="text-sm text-gray-500 mt-1">Kelola informasi profil dan keamanan akun Anda.</p>
      </div>

      {/* Wrapper Card Besar (Sama seperti halaman Pengaturan) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Tab Navigation (Sama seperti halaman Pengaturan) */}
        <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50/50 scrollbar-hide">
          <button
            onClick={() => setActiveTab('profil')}
            className={`
              flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
              ${
                activeTab === 'profil'
                  ? 'text-[#005b9f] border-b-2 border-[#005b9f] bg-white'
                  : 'text-gray-500 hover:text-[#1d4ed8] hover:bg-gray-100/50 border-b-2 border-transparent'
              }
            `}
          >
            <User size={18} className={activeTab === 'profil' ? 'text-[#005b9f]' : 'text-gray-400'} />
            Informasi Profil
          </button>
          
          <button
            onClick={() => setActiveTab('password')}
            className={`
              flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
              ${
                activeTab === 'password'
                  ? 'text-[#005b9f] border-b-2 border-[#005b9f] bg-white'
                  : 'text-gray-500 hover:text-[#1d4ed8] hover:bg-gray-100/50 border-b-2 border-transparent'
              }
            `}
          >
            <ShieldCheck size={18} className={activeTab === 'password' ? 'text-[#005b9f]' : 'text-gray-400'} />
            Keamanan Password
          </button>
        </div>

        {/* Konten Tab */}
        <div className="p-6">
          
          {/* ================= TAB 1: EDIT PROFIL ================= */}
          {activeTab === 'profil' && (
            <form onSubmit={handleUpdateProfile} className="space-y-5 max-w-2xl">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-3">
                <div className="p-2 bg-blue-50 text-[#005b9f] rounded-lg">
                  <User size={20} />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Informasi Profil</h2>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <User size={16} className="text-gray-400" /> Nama Lengkap
                </label>
                <input 
                  type="text" required maxLength={255} 
                  value={profileData.name} 
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})} 
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] focus:border-[#0088cc] outline-none transition-all" 
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <Mail size={16} className="text-gray-400" /> Alamat Email
                </label>
                <input 
                  type="email" required 
                  value={profileData.email} 
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})} 
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] focus:border-[#0088cc] outline-none transition-all" 
                />
                <p className="text-xs text-gray-400 mt-1">Email otomatis diubah ke huruf kecil.</p>
              </div>
              
              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button 
                  type="submit" disabled={isSavingProfile} 
                  className="flex items-center gap-2 bg-[#005b9f] hover:bg-[#004a82] text-white px-6 py-2.5 rounded-lg font-medium transition-all disabled:opacity-70"
                >
                  {isSavingProfile ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  {isSavingProfile ? 'Menyimpan...' : 'Simpan Profil'}
                </button>
              </div>
            </form>
          )}

          {/* ================= TAB 2: GANTI PASSWORD ================= */}
          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword} className="space-y-5 max-w-2xl">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <ShieldCheck size={20} />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Keamanan Password</h2>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <Lock size={16} className="text-gray-400" /> Password Saat Ini
                </label>
                <div className="relative">
                  <input 
                    type={showCurrent ? 'text' : 'password'} required 
                    value={passwordData.current_password} 
                    onChange={(e) => setPasswordData({...passwordData, current_password: e.target.value})} 
                    className="w-full px-4 py-2.5 pr-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] focus:border-[#0088cc] outline-none transition-all" 
                  />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <Lock size={16} className="text-gray-400" /> Password Baru
                </label>
                <div className="relative">
                  <input 
                    type={showNew ? 'text' : 'password'} required 
                    value={passwordData.password} 
                    onChange={(e) => setPasswordData({...passwordData, password: e.target.value})} 
                    className="w-full px-4 py-2.5 pr-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] focus:border-[#0088cc] outline-none transition-all" 
                  />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                  <Lock size={16} className="text-gray-400" /> Konfirmasi Password Baru
                </label>
                <div className="relative">
                  <input 
                    type={showConfirm ? 'text' : 'password'} required 
                    value={passwordData.password_confirmation} 
                    onChange={(e) => setPasswordData({...passwordData, password_confirmation: e.target.value})} 
                    className="w-full px-4 py-2.5 pr-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] focus:border-[#0088cc] outline-none transition-all" 
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button 
                  type="submit" disabled={isSavingPassword} 
                  className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all disabled:opacity-70"
                >
                  {isSavingPassword ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                  {isSavingPassword ? 'Menyimpan...' : 'Ubah Password'}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}