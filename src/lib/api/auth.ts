import api from '@/lib/axios';
import axios from 'axios';
import { User } from '@/types';

export interface LoginResponse {
  user: User;
  token: string;
  token_type: string;
}

export async function loginApi(email: string, password: string) {
  await axios.get('http://127.0.0.1:8000/sanctum/csrf-cookie', { 
    withCredentials: true 
  });

  const response = await api.post('/auth/login', { email, password });
  return response.data.data as LoginResponse;
}

// Tambahan: Fungsi untuk mengambil data user terbaru
export async function getMeApi() {
  const response = await api.get('/auth/me');
  return response.data.data as User;
}