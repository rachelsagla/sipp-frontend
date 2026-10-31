import api from '@/lib/axios';

// 1. Ambil daftar dokumen berdasarkan ID Layanan
export async function getDokumenByLayanan(layananId: string) {
  const res = await api.get(`/admin/dokumen?layanan_info_id=${layananId}`);
  return res.data.data;
}

// 2. Upload dokumen baru
export async function uploadDokumen(formData: FormData) {
  const res = await api.post('/admin/dokumen', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

// 3. Hapus dokumen (Soft Delete)
export async function deleteDokumen(id: string) {
  const res = await api.delete(`/admin/dokumen/${id}`);
  return res.data;
}