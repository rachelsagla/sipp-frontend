'use client';

import { Edit, Trash2, Power, RotateCcw, ShieldAlert } from 'lucide-react';
import { User } from '@/lib/api/users';

interface UserTableProps {
  users: User[];
  canManage: boolean;
  currentUserId: string; // ID user yang sedang login
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onToggle: (user: User) => void;
  onRestore: (user: User) => void;
}

export default function UserTable({ 
  users, canManage, currentUserId, onEdit, onDelete, onToggle, onRestore 
}: UserTableProps) {
  
  // Fungsi pewarnaan badge role
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'superadmin': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'admin': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (users.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
        <ShieldAlert className="mx-auto h-12 w-12 text-gray-300 mb-3" />
        <p className="text-gray-500 font-medium">Tidak ada data akun ditemukan.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-gray-600">
        <thead className="bg-gray-50 text-gray-700 uppercase font-medium border-y border-gray-200">
          <tr>
            <th className="px-6 py-4">Nama & Email</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Bidang</th>
            <th className="px-6 py-4">Status</th>
            {canManage && <th className="px-6 py-4 text-right">Aksi</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const isDeleted = !!user.deleted_at;

            return (
              <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-semibold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-full border uppercase ${getRoleBadge(user.role)}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {user.role === 'operator' ? (
                    <span className="text-gray-800">{user.bidang?.nama_bidang || '-'}</span>
                  ) : (
                    <span className="text-gray-400 italic">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`flex items-center gap-1.5 text-xs font-medium ${user.is_active ? 'text-green-600' : 'text-red-600'}`}>
                    <span className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                    {user.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                
                {/* Kolom Aksi (Hanya muncul jika canManage = true) */}
                {canManage && (
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      
                      {/* JIKA AKUN DIHAPUS (SOFT DELETE) */}
                      {isDeleted ? (
                        <button 
                          onClick={() => onRestore(user)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Pulihkan Akun"
                        >
                          <RotateCcw size={18} />
                        </button>
                      ) : (
                        <>
                          {/* TOMBOL EDIT */}
                          <button 
                            onClick={() => onEdit(user)}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Akun"
                          >
                            <Edit size={18} />
                          </button>
                          
                          {/* TOMBOL TOGGLE STATUS (Sembunyikan jika akun sendiri) */}
                          {!isSelf && (
                            <button 
                              onClick={() => onToggle(user)}
                              className={`p-2 rounded-lg transition-colors ${user.is_active ? 'text-gray-600 hover:bg-gray-100' : 'text-green-600 hover:bg-green-50'}`}
                              title={user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            >
                              <Power size={18} />
                            </button>
                          )}

                          {/* TOMBOL HAPUS (Sembunyikan jika akun sendiri) */}
                          {!isSelf && (
                            <button 
                              onClick={() => onDelete(user)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Hapus Akun"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </>
                      )}

                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}