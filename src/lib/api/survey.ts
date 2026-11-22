// src/lib/api/survey.ts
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

// REVISI #13 + D.10/D.11: Setup 4 Triwulan, dengan opsi replace_existing
export async function setupTahunPeriode(tahun: number, replaceExisting = false) {
  const res = await api.post('/admin/survei/periode/setup-tahun', {
    tahun,
    replace_existing: replaceExisting,
  });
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

// --- Fungsi Publik ---
export async function getFormSurvei(params?: Record<string, any>) {
  const res = await api.get('/public/survei/form', { params });
  return res.data.data;
}

export async function submitSurvei(payload: any) {
  const res = await api.post('/public/survei/submit', payload);
  return res.data;
}

// --- Manajemen Responden (REVISI #6: restore/force-delete DIHAPUS) ---
export async function getRespondenSurvei(periodeId: string) {
  const res = await api.get(`/admin/survei/responden?periode_id=${periodeId}`);
  return res.data.data;
}

export async function softDeleteResponden(id: string) {
  const res = await api.delete(`/admin/survei/responden/${id}`);
  return res.data;
}

// --- Export: PREVIEW (BARU) + Excel/PDF dengan filter bulan (REVISI #15) ---
export async function getExportPreview(periodeId: string, jenis: 'IKM' | 'IPKP' | 'IPAK') {
  const res = await api.get('/admin/survei/export/preview', {
    params: { periode_id: periodeId, jenis },
  });
  return res.data.data;
}

export async function exportSurveiExcel(
  periodeId: string,
  jenis: 'IKM' | 'IPKP' | 'IPAK',
  bulan?: string,
) {
  const params: Record<string, string> = { periode_id: periodeId, jenis };
  if (bulan) params.bulan = bulan;
  const res = await api.get('/admin/survei/export/excel', {
    params,
    responseType: 'blob',
    headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
  return res;
}

export async function exportSurveiPdf(
  periodeId: string,
  jenis: 'IKM' | 'IPKP' | 'IPAK',
  bulan?: string,
) {
  const params: Record<string, string> = { periode_id: periodeId, jenis };
  if (bulan) params.bulan = bulan;
  const res = await api.get('/admin/survei/export/pdf', {
    params,
    responseType: 'blob',
    headers: { Accept: 'application/pdf' },
  });
  return res;
}

//  Fitur Tempat Sampah & Restore Responden (Superadmin)
export async function getTrashedResponden(periodeId: string) {
  const res = await api.get(`/admin/survei/responden-trash?periode_id=${periodeId}`);
  return res.data.data;
}

export async function restoreResponden(id: string) {
  const res = await api.post(`/admin/survei/responden/${id}/restore`);
  return res.data;
}