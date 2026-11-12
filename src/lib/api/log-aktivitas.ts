import api from '@/lib/axios';

export const getLogAktivitas = async (params?: any) => {
  const res = await api.get('/admin/log-aktivitas', { params });
  return res.data;
};

export const getLogFilters = async () => {
  const res = await api.get('/admin/log-aktivitas/filters');
  return res.data.data; 
};

export const getArsipLog = async (params?: any) => {
  const res = await api.get('/admin/log-aktivitas/arsip', { params });
  return res.data;
};

export const getMetaLog = async () => {
  const res = await api.get('/admin/log-aktivitas/meta');
  return res.data;
};

export const deleteLog = async (id: string, reason: string) => {
  const res = await api.delete(`/admin/log-aktivitas/${id}`, { data: { reason } });
  return res.data;
};

export const restoreLog = async (id: string) => {
  const res = await api.post(`/admin/log-aktivitas/${id}/restore`);
  return res.data;
};

export const forceDeleteLog = async (id: string) => {
  const response = await api.delete(`/admin/log-aktivitas/${id}/force-delete`);
  return response.data;
};