import api from '@/lib/axios';

// --- API KATEGORI ---
export async function getAdminKategori() {
  const res = await api.get('/admin/kategori-layanan');
  return res.data.data;
}

// --- API LAYANAN ---
export async function getAdminLayanan() {
  const res = await api.get('/admin/layanan');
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

export async function deleteLayanan(id: string) {
  const res = await api.delete(`/admin/layanan/${id}`);
  return res.data;
}

export async function toggleStatusLayanan(id: string) {
  const res = await api.patch(`/admin/layanan/${id}/toggle-status`);
  return res.data;
}