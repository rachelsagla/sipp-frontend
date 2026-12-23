import api from '@/lib/axios';

import { User } from '@/types';
// import axios from 'axios';
export interface LoginResponse {
  user: User;
  token: string;
  token_type: string;
  must_change_password?: boolean;
}

export async function loginApi(nip: string, password: string) {
//   await axios.get('http://127.0.0.1:8000/sanctum/csrf-cookie', {
//     withCredentials: true,
//   });
  const response = await api.post('/auth/login', { nip, password });
  return response.data.data as LoginResponse;
}


export async function getProfile() {
  const response = await api.get('/auth/me');
  return response.data.data as User;
}

export async function changePassword(data: {
  current_password: string;
  password: string;
  password_confirmation: string;
}) {
  const response = await api.put('/auth/change-password', data);
  return response.data;
}
