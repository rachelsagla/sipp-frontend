import api from '@/lib/axios';

// 1. Ambil Layanan (Mendukung Pagination & Trash)
export async function getAdminLayanan(params?: { page?: number, trashed?: string, search?: string }) {
  const res = await api.get('/admin/layanan', { params });
  return res.data; // Mengembalikan { data: [...], meta: {...} }
}

// 2. Ambil Kategori (Untuk Dropdown Form)
export async function getAdminKategori() {
  const res = await api.get('/admin/kategori-layanan');
  return res.data.data;
}

export async function createLayanan(data: any) {
  const res = await api.post('/admin/layanan', data);
  return res.data;
}

export async function updateLayanan(id: string, data: any) {
  const res = await api.put(`/admin/layanan/${id}`, data);
  return res.data;
}

export async function toggleStatusLayanan(id: string) {
  const res = await api.patch(`/admin/layanan/${id}/toggle-status`);
  return res.data;
}

export async function deleteLayanan(id: string) {
  const res = await api.delete(`/admin/layanan/${id}`);
  return res.data;
}

export async function restoreLayanan(id: string) {
  const res = await api.post(`/admin/layanan/${id}/restore`);
  return res.data;
}