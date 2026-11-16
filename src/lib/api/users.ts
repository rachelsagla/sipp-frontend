import api from '@/lib/axios';

// --- INTERFACES ---

export type RoleType = 'superadmin' | 'admin' | 'operator';

export interface Bidang {
  id: string;
  nama_bidang: string;
  deskripsi?: string;
  jumlah_operator?: number;
}

export interface User {
  id: string;
  name: string;
  nip: string;
  role: RoleType;
  bidang_id: string | null;
  bidang?: Bidang | null;
  is_active: boolean;
  must_change_password?: boolean;
  last_login_at?: string | null;
  created_at: string;
  deleted_at?: string | null;
}

export interface UserListResponse {
  data: User[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
    can_manage: boolean;
  };
}

export interface UserPayload {
  name: string;
  nip: string;
  role: RoleType;
  bidang_id?: string | null;
  is_active: boolean;   
}

// --- API FUNCTIONS: MANAJEMEN USER ---

/**
 * GET /admin/users
 */
export const getUsers = async (params?: { role?: string; is_active?: string; search?: string; trashed?: string }) => {
  const response = await api.get<UserListResponse>('/admin/users', { params });
  return response.data;
};

/**
 * POST /admin/users
 */
export const createUser = async (payload: UserPayload) => {
  const response = await api.post('/admin/users', payload);
  return response.data;
};

/**
 * PUT /admin/users/{id}
 */
export const updateUser = async (id: string, payload: UserPayload) => {
  const response = await api.put(`/admin/users/${id}`, payload);
  return response.data;
};

/**
 * DELETE /admin/users/{id} (Soft Delete)
 */
export const deleteUser = async (id: string) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

/**
 * POST /admin/users/{id}/reset-password (BARU)
 */
export const resetUserPassword = async (id: string) => {
  const response = await api.post(`/admin/users/${id}/reset-password`);
  return response.data;
};

/**
 * PATCH /admin/users/{id}/toggle-aktif
 */
export const toggleUserStatus = async (id: string) => {
  const response = await api.patch(`/admin/users/${id}/toggle-aktif`);
  return response.data;
};

// --- API FUNCTIONS: BIDANG ---

export const getBidangList = async (): Promise<{ data: Bidang[] }> => {
  const response = await api.get<{ data: Bidang[] }>('/admin/bidang');
  return response.data;
};

export const createBidang = async (payload: { nama_bidang: string; deskripsi?: string }) => {
  const response = await api.post('/admin/bidang', payload);
  return response.data;
};

export const updateBidang = async (id: string, payload: { nama_bidang: string; deskripsi?: string }) => {
  const response = await api.put(`/admin/bidang/${id}`, payload);
  return response.data;
};

export const deleteBidang = async (id: string) => {
  const response = await api.delete(`/admin/bidang/${id}`);
  return response.data;
};