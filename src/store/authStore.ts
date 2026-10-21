import { create } from 'zustand';

export type Role = 'superadmin' | 'admin' | 'operator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sipp_token', token);
      localStorage.setItem('sipp_user', JSON.stringify(user));
    }
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sipp_token');
      localStorage.removeItem('sipp_user');
    }
    set({ user: null, token: null, isAuthenticated: false });
  },
}));