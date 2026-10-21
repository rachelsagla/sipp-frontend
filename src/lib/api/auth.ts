import api from '@/lib/axios';
import { User } from '@/types';

export interface LoginResponse {
  user: User;
  token: string;
  token_type: string;
}

export async function loginApi(email: string, password: string) {
  // Menembak endpoint API Backend Laravel
  const response = await api.post('/auth/login', {
    email,
    password,
  });
  
  // Mengambil data user dan token dari response backend
  return response.data.data as LoginResponse;
}