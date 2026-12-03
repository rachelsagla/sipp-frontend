import api from '@/lib/axios';

export async function getBerandaPublic() {
  // Menembak endpoint API Backend
  const response = await api.get('/public/beranda');
  
  // Mengembalikan data sesuai dengan JSON 
  return response.data.data;
}