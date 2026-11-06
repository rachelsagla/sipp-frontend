'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getUsers, User, getBidangList, Bidang, 
  deleteUser, toggleUserStatus, restoreUser 
} from '@/lib/api/users';
import { useAuthStore } from '@/store/authStore';

import UserTable from '@/components/admin/user/UserTable';
import UserFormModal from '@/components/admin/user/UserFormModal';
import ConfirmActionModal from '@/components/admin/user/ConfirmActionModal';

export default function ManajemenUserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [bidangList, setBidangList] = useState<Bidang[]>([]);
  const [loading, setLoading] = useState(true);
  
  // AMBIL DATA USER DARI STORE (ZUSTAND)
  const { user: currentUser } = useAuthStore();

  // LOGIKA MUTLAK: Jika role superadmin, aktifkan fitur kelola
  const canManage = currentUser?.role === 'superadmin';
  const currentUserId = currentUser?.id || ''; 

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'toggle' | 'restore', user: User } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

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

  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [search, roleFilter]);

  const handleOpenForm = (user?: User) => {
    setSelectedUser(user || null);
    setIsFormOpen(true);
  };

  const handleOpenConfirm = (type: 'delete' | 'toggle' | 'restore', user: User) => {
    setConfirmAction({ type, user });
    setIsConfirmOpen(true);
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    setIsProcessing(true);
    
    try {
      const { type, user } = confirmAction;
      if (type === 'delete') await deleteUser(user.id);
      if (type === 'toggle') await toggleUserStatus(user.id);
      if (type === 'restore') await restoreUser(user.id);
      
      toast.success('Aksi berhasil dilakukan');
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
    if (type === 'restore') return {
      title: 'Pulihkan Akun?', description: `Akun ${user.name} akan diaktifkan kembali.`, actionType: 'primary' as const, actionText: 'Pulihkan'
    };
    return {
      title: user.is_active ? 'Nonaktifkan Akun?' : 'Aktifkan Akun?', description: `Status akun ${user.name} akan diubah.`, actionType: 'warning' as const, actionText: 'Ya, Ubah'
    };
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Akun</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola akun admin, superadmin, dan operator bidang.</p>
        </div>
        
        {/* TOMBOL INI HANYA MUNCUL JIKA ROLE ADALAH SUPERADMIN */}
        {canManage && (
          <button onClick={() => handleOpenForm()} className="flex items-center gap-2 bg-[#005b9f] hover:bg-[#004a82] text-white px-5 py-2.5 rounded-lg font-medium transition-all">
            <Plus size={18} /> Tambah Akun
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Cari nama atau email..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none bg-white min-w-[150px]">
            <option value="">Semua Role</option>
            <option value="superadmin">Superadmin</option>
            <option value="admin">Admin</option>
            <option value="operator">Operator</option>
          </select>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#005b9f]" />
            <p>Memuat data akun...</p>
          </div>
        ) : (
          <UserTable 
            users={users} canManage={canManage} currentUserId={currentUserId}
            onEdit={(user) => handleOpenForm(user)}
            onDelete={(user) => handleOpenConfirm('delete', user)}
            onToggle={(user) => handleOpenConfirm('toggle', user)}
            onRestore={(user) => handleOpenConfirm('restore', user)}
          />
        )}
      </div>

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