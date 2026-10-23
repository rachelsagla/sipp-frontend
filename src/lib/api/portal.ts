import api from '@/lib/axios';

// --- PUBLIC ---
export async function getPortalPublic() {
  const res = await api.get('/public/portal');
  return res.data.data;
}

// --- ADMIN ---
export async function getAdminPortal(params?: { status?: string, search?: string }) {
  // Hanya kirim parameter jika ada isinya
  const cleanParams: any = {};
  if (params?.status) cleanParams.status = params.status;
  if (params?.search) cleanParams.search = params.search;

  const res = await api.get('/admin/portal', { params: cleanParams });
  
  // Pastikan mengembalikan array, meskipun datanya kosong
  return res.data.data || []; 
}

export async function createPortal(formData: FormData) {
  const res = await api.post('/admin/portal', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

export async function updatePortal(id: string, formData: FormData) {
  // Trik Laravel untuk kirim file via method PUT
  formData.append('_method', 'PUT');
  const res = await api.post(`/admin/portal/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

export async function toggleStatusPortal(id: string) {
  const res = await api.patch(`/admin/portal/${id}/toggle-status`);
  return res.data;
}

export async function deletePortal(id: string) {
  const res = await api.delete(`/admin/portal/${id}`);
  return res.data;
}