import api from '@/lib/axios';

// --- Manajemen Periode ---
export async function getPeriodeSurvei() {
  const res = await api.get('/admin/survei/periode');
  return res.data.data;
}

export async function createPeriodeSurvei(data: any) {
  const res = await api.post('/admin/survei/periode', data);
  return res.data;
}

export async function updatePeriodeSurvei(id: string, data: any) {
  const res = await api.put(`/admin/survei/periode/${id}`, data);
  return res.data;
}

export async function deletePeriodeSurvei(id: string) {
  const res = await api.delete(`/admin/survei/periode/${id}`);
  return res.data;
}

// --- Manajemen Pertanyaan ---
export async function getPertanyaanSurvei(periodeId: string) {
  const res = await api.get(`/admin/survei/pertanyaan?periode_id=${periodeId}`);
  return res.data.data;
}

// --- Manajemen Jenis Layanan ---
export async function getJenisLayananSurvei() {
  const res = await api.get('/admin/survei/jenis-layanan');
  return res.data.data;
}

// --- Fungsi Publik (untuk form survei) ---
export async function getFormSurvei() {
  const res = await api.get('/public/survei/form');
  return res.data.data;
}

export async function submitSurvei(payload: any) {
  const res = await api.post('/public/survei/submit', payload);
  return res.data;
}

// --- Manajemen Responden (Trash & Force Delete) ---

//  Ambil data responden aktif
export async function getRespondenSurvei(periodeId: string) {
  const res = await api.get(`/admin/survei/responden?periode_id=${periodeId}`);
  return res.data.data;
}

//  Ambil data responden di tempat sampah (trashed)
export async function getTrashedResponden(periodeId: string) {
  const res = await api.get(`/admin/survei/responden/trashed?periode_id=${periodeId}`);
  return res.data.data; // Sesuaikan jika bentuk responsenya dibungkus .data lagi
}

// Soft Delete (Pindah ke sampah)
export async function softDeleteResponden(id: string) {
  const res = await api.delete(`/admin/survei/responden/${id}`);
  return res.data;
}

//  Restore (Pulihkan dari sampah)
export async function restoreResponden(id: string) {
  const res = await api.post(`/admin/survei/responden/${id}/restore`);
  return res.data;
}

// Force Delete (Hapus Permanen)
export async function forceDeleteResponden(id: string) {
  const res = await api.delete(`/admin/survei/responden/${id}/force-delete`);
  return res.data;
}