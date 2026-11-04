'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { User, Bidang, createUser, updateUser, UserPayload } from '@/lib/api/users';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userToEdit: User | null;
  bidangList: Bidang[];
}

export default function UserFormModal({ isOpen, onClose, onSuccess, userToEdit, bidangList }: UserFormModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<UserPayload>({
    name: '',
    email: '',
    password: '',
    role: 'operator',
    bidang_id: '',
    is_active: true,
  });

  // Isi form jika mode edit
  useEffect(() => {
    if (userToEdit) {
      setFormData({
        name: userToEdit.name || '',
        email: userToEdit.email || '',
        password: '', // Kosongkan password saat edit
        role: userToEdit.role || 'operator',
        bidang_id: userToEdit.bidang_id || '',
        is_active: userToEdit.is_active ?? true,
      });
    } else {
      // Reset form jika mode tambah
      setFormData({ name: '', email: '', password: '', role: 'operator', bidang_id: '', is_active: true });
    }
  }, [userToEdit, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    // Handle checkbox untuk is_active
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
      return;
    }

    // Jika role berubah menjadi admin/superadmin, reset bidang_id
    if (name === 'role') {
      setFormData((prev) => ({ 
        ...prev, 
        role: value as any, 
        bidang_id: value === 'operator' ? prev.bidang_id : null 
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Validasi Frontend
      if (formData.role === 'operator' && !formData.bidang_id) {
        throw new Error('Bidang wajib dipilih untuk role Operator');
      }

      const payload = { ...formData };
      // Hapus password dari payload jika kosong (saat edit)
      if (!payload.password) delete payload.password;

      if (userToEdit) {
        await updateUser(userToEdit.id, payload);
        toast.success('Akun berhasil diperbarui');
      } else {
        await createUser(payload);
        toast.success('Akun berhasil ditambahkan');
      }
      
      onSuccess();
      onClose();
    } catch (error: any) {
      // Tangkap error validasi dari backend (422)
      const backendError = error?.response?.data?.errors;
      if (backendError) {
        const firstError = Object.values(backendError)[0] as string[];
        toast.error(firstError[0] || 'Validasi gagal');
      } else {
        toast.error(error?.message || 'Terjadi kesalahan');
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Modal */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">
            {userToEdit ? 'Edit Akun' : 'Tambah Akun Baru'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password {userToEdit ? '(Kosongkan jika tidak diubah)' : '*'}
            </label>
            <input
              type="password"
              name="password"
              required={!userToEdit}
              minLength={8}
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none bg-white"
              >
                <option value="operator">Operator</option>
                <option value="admin">Admin</option>
                <option value="superadmin">Superadmin</option>
              </select>
            </div>

            {/* Dropdown Bidang HANYA muncul jika role = operator */}
            {formData.role === 'operator' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bidang *</label>
                <select
                  name="bidang_id"
                  required
                  value={formData.bidang_id || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0088cc] outline-none bg-white"
                >
                  <option value="" disabled>Pilih Bidang</option>
                  {bidangList.map((b) => (
                    <option key={b.id} value={b.id}>{b.nama_bidang}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mt-2">
            <input
              type="checkbox"
              name="is_active"
              id="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-5 h-5 text-[#005b9f] rounded focus:ring-[#005b9f]"
            />
            <label htmlFor="is_active" className="text-sm text-gray-700 font-medium cursor-pointer">
              Akun Aktif
            </label>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#005b9f] rounded-lg hover:bg-[#004a82] disabled:opacity-70"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}