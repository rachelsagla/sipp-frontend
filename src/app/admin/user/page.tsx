// src/app/admin/user/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getUsers, User, getBidangList, Bidang, 
  deleteUser, toggleUserStatus, resetUserPassword 
} from '@/lib/api/users';
import { useAuthStore } from '@/store/authStore';

import UserTable from '@/components/admin/user/UserTable';
import UserFormModal from '@/components/admin/user/UserFormModal';
import ConfirmActionModal from '@/components/admin/user/ConfirmActionModal';
import BidangTab from '@/components/admin/user/BidangTab';

export default function ManajemenUserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [bidangList, setBidangList] = useState<Bidang[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { user: currentUser } = useAuthStore();

  const canManage = currentUser?.role === 'superadmin';
  const currentUserId = currentUser?.id || ''; 

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'toggle' | 'reset', user: User } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const [activeTab, setActiveTab] = useState<'akun' | 'bidang'>('akun');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [userRes, bidangRes] = await Promise.all([
        getUsers({ search: search || undefined, role: roleFilter || undefined }),
        getBidangList()
      ]);
      setUsers(userRes?.data || []);
      setBidangList(bidangRes?.data || []);
    } catch (error) {
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const refreshBidang = async () => {
    try {
      const bidangRes = await getBidangList();
      setBidangList(bidangRes?.data || []);
    } catch (error) {
      toast.error('Gagal memuat data bidang');
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [search, roleFilter]);

  const handleOpenForm = (user?: User) => {
    setSelectedUser(user || null);
    setIsFormOpen(true);
  };

  const handleOpenConfirm = (type: 'delete' | 'toggle' | 'reset', user: User) => {
    setConfirmAction({ type, user });
    setIsConfirmOpen(true);
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    setIsProcessing(true);
    
    try {
      const { type, user } = confirmAction;
      
      if (type === 'reset') {
        const res = await resetUserPassword(user.id);
        const defaultPassword = user.nip ? user.nip.slice(-8) : '********';
        toast.success(
          res?.message || `Password berhasil direset. Password default: ${defaultPassword}`, 
          { duration: 6000 }
        );
      } else {
        if (type === 'delete') await deleteUser(user.id);
        if (type === 'toggle') await toggleUserStatus(user.id);
        toast.success('Status akun berhasil diperbarui');
      }
      setIsConfirmOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Gagal melakukan aksi');
    } finally {
      setIsProcessing(false);
    }
  };

  const getConfirmConfig = () => {
    if (!confirmAction) return { title: '', description: '', actionType: 'primary' as const, actionText: '' };
    const { type, user } = confirmAction;
    
    if (type === 'delete') return {
      title: 'Hapus Akun?', description: `Akun ${user.name} akan dihapus (Soft Delete).`, actionType: 'danger' as const, actionText: 'Ya, Hapus'
    };

    if (type === 'reset') return {
      title: 'Reset Password?', description: `Password akun ${user.name} akan direset ke 8 digit terakhir NIP.`, actionType: 'warning' as const, actionText: 'Ya, Reset'
    };
    return {
      title: user.is_active ? 'Nonaktifkan Akun?' : 'Aktifkan Akun?', description: `Status akun ${user.name} akan diubah.`, actionType: 'warning' as const, actionText: 'Ya, Ubah'
    };
  };

  return (
    <div className="-mt-5 px-6 pb-6 max-w-7xl mx-auto space-y-6 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Akun</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola akun admin, superadmin, dan operator bidang.</p>
        </div>
        
        {canManage && activeTab === 'akun' && (
          <button onClick={() => handleOpenForm()} className="flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all">
            <Plus size={18} /> Tambah Akun
          </button>
        )}
      </div>

      {canManage && (
        <div className="flex gap-6 border-b border-gray-200">
          {([['akun', 'Akun'], ['bidang', 'Bidang']] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`pb-3 -mb-px text-sm font-medium border-b-2 transition-colors ${
                activeTab === key
                  ? 'border-primary-700 text-primary-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {activeTab === 'akun' && (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Cari nama atau NIP..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-4 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none bg-white min-w-[150px]">
            <option value="">Semua Role</option>
            <option value="superadmin">Superadmin</option>
            <option value="admin">Admin</option>
            <option value="operator">Operator</option>
          </select>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
            <p className="text-sm">Memuat data akun...</p>
          </div>
        ) : (
          <UserTable 
            users={users} canManage={canManage} currentUserId={currentUserId}
            onEdit={(user) => handleOpenForm(user)}
            onDelete={(user) => handleOpenConfirm('delete', user)}
            onToggle={(user) => handleOpenConfirm('toggle', user)}
            onResetPassword={(user) => handleOpenConfirm('reset', user)}
          />
        )}
      </div>
      )}

      {activeTab === 'bidang' && canManage && <BidangTab onChange={refreshBidang} />}

      <UserFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSuccess={fetchData}
        userToEdit={selectedUser}
        bidangList={bidangList}
      />

      <ConfirmActionModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeAction}
        isLoading={isProcessing}
        {...getConfirmConfig()}
      />
    </div>
  );
}