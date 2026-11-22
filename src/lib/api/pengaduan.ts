// src/lib/api/pengaduan.ts
import api from '@/lib/axios';

export interface PengaduanPayload {
  kategori_id: string;
  isi_pengaduan: string;
  lampiran?: File | null;
}

// ==================== PUBLIC ====================

export const submitPengaduan = async (data: PengaduanPayload) => {
  const formData = new FormData();
  formData.append('kategori_id', data.kategori_id);
  formData.append('isi_pengaduan', data.isi_pengaduan);
  
  if (data.lampiran) {
    formData.append('lampiran', data.lampiran);
  }

  const response = await api.post('/public/pengaduan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const cekStatusPengaduan = async (kodeTiket: string) => {
  const response = await api.get(`/public/pengaduan/cek/${kodeTiket}`);
  return response.data;
};

export const balasPengaduanPublik = async (kodeTiket: string, isi_balasan: string) => {
  const response = await api.post(`/public/pengaduan/${kodeTiket}/balas`, { isi_balasan });
  return response.data;
};

export const beriFeedbackPublik = async (kodeTiket: string, data: { status_kepuasan: 'puas' | 'tidak_puas', alasan_tidak_puas?: string }) => {
  const response = await api.post(`/public/pengaduan/${kodeTiket}/feedback`, data);
  return response.data;
};

export const getKategoriPengaduan = async () => {
  const response = await api.get('/public/pengaduan/kategori');
  return response.data;
};

// ==================== ADMIN ====================

export const getDaftarPengaduanAdmin = async (params?: Record<string, any>) => {
  const cleanParams: Record<string, any> = {};
  if (params?.search) cleanParams.search = params.search;
  if (params?.status) cleanParams.status = params.status;

  const response = await api.get('/admin/pengaduan', { params: cleanParams });
  return response.data;
};

export const getDetailPengaduanAdmin = async (id: string) => {
  const response = await api.get(`/admin/pengaduan/${id}`);
  return response.data;
};

export const getOperatorByKategori = async (kategori_id: string) => {
  const response = await api.get(`/admin/pengaduan/operator-per-kategori/${kategori_id}`);
  return response.data;
};

export const forwardPengaduanAdmin = async (id: string, operator_id: string) => {
  const response = await api.post(`/admin/pengaduan/${id}/forward`, { operator_id });
  return response.data;
};

export const reopenPengaduanAdmin = async (id: string, alasan: string) => {
  const res = await api.post(`/admin/pengaduan/${id}/reopen`, { alasan });
  return res.data;
};

// ==================== OPERATOR ====================

export const getDaftarPengaduanOperator = async (params?: Record<string, any>) => {
  const response = await api.get('/operator/pengaduan', { params });
  return response.data;
};

export const getDetailPengaduanOperator = async (id: string) => {
  const response = await api.get(`/operator/pengaduan/${id}`);
  return response.data;
};

export const tandaiDibacaOperator = async (id: string) => {
  const response = await api.post(`/operator/pengaduan/${id}/baca`);
  return response.data;
};

export const balasPengaduanOperator = async (id: string, isi_balasan: string) => {
  const response = await api.post(`/operator/pengaduan/${id}/balas`, { isi_balasan });
  return response.data;
};

export const updateStatusPengaduanOperator = async (id: string, status: string) => {
  const response = await api.patch(`/operator/pengaduan/${id}/status`, { status });
  return response.data;
};

export const reopenPengaduanOperator = async (id: string, alasan: string) => {
  const response = await api.post(`/operator/pengaduan/${id}/reopen`, { alasan });
  return response.data;
};

// ==================== EXPORT PENGADUAN ====================

export interface ExportFilterParams {
  tahun?: string | number;
  bulan?: string | number;
  dari?: string;
  sampai?: string;
  bidang_id?: string;
}

export const getPreviewExportPengaduan = async (params: ExportFilterParams) => {
  const res = await api.get('/admin/pengaduan/export/preview', { params });
  return res.data.data;
};

export const exportPengaduanExcel = async (params: ExportFilterParams) => {
  const res = await api.get('/admin/pengaduan/export/excel', {
    params,
    responseType: 'blob',
    headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
  return res;
};

export const exportPengaduanPdf = async (params: ExportFilterParams) => {
  const res = await api.get('/admin/pengaduan/export/pdf', {
    params,
    responseType: 'blob',
    headers: { Accept: 'application/pdf' },
  });
  return res;
};

export function getFilenameFromHeaders(headers: any, fallback: string) {
  const disposition = headers?.['content-disposition'];
  if (disposition && disposition.includes('filename=')) {
    const filename = disposition.split('filename=')[1].replace(/['"]/g, '');
    return decodeURIComponent(filename);
  }
  return fallback;
}