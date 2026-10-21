import api from '@/lib/axios';

export async function getBerandaPublic() {
  // Menembak endpoint API Backend
  const response = await api.get('/public/beranda');
  
  // Mengembalikan data sesuai dengan JSON yang kita lihat kemarin
  return response.data.data;
}