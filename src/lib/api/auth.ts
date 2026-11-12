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

// me 
export async function getProfile() {
  const response = await api.get('/auth/me');
  // Mengembalikan object user langsung (sesuai response "data": { ... })
  return response.data.data as User; 
}

// profile 
export async function updateProfile(data: { name: string; email: string }) {
  const response = await api.put('/auth/profile', data);
  return response.data;
}

// forgot-password 
export async function forgotPassword(email: string) {
  const response = await api.post('/auth/forgot-password', { 
    email: email.toLowerCase().trim() 
  });
  return response.data;
}

// reset-password 
export async function resetPassword(data: any) {
  const response = await api.post('/auth/reset-password', data);
  return response.data;
}

// Fungsi Ganti Password
export async function changePassword(data: any) {
  const response = await api.put('/auth/change-password', data);
  return response.data;
}