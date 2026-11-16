import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getProfile } from '@/lib/api/auth';
import api from '@/lib/axios';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  mustChangePassword: boolean;
  login: (token: string, mustChangePassword?: boolean) => void;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  setMustChangePassword: (val: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      mustChangePassword: false,

      login: (token, mustChangePassword = false) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sipp_token', token);
        }
        set({ token, user: null, mustChangePassword });
      },

      logout: async () => {
        const token =
          get().token ||
          (typeof window !== 'undefined' ? localStorage.getItem('sipp_token') : null);
        if (token) {
          try {
            await api.post('/auth/logout');
          } catch (error: any) {
            if (error?.response?.status !== 401) {
              console.error('Gagal logout dari server:', error);
            }
          }
        }
        if (typeof window !== 'undefined') {
          localStorage.removeItem('sipp_token');
          localStorage.removeItem('sipp_user');
        }
        set({ user: null, token: null, mustChangePassword: false });
      },

      fetchUser: async () => {
        const token =
          get().token ||
          (typeof window !== 'undefined' ? localStorage.getItem('sipp_token') : null);
        if (!token) {
          set({ isLoading: false, user: null });
          return;
        }
        try {
          set({ isLoading: true });
          const userData = await getProfile();
          set({
            user: userData,
            isLoading: false,
            mustChangePassword:
              userData?.must_change_password === true || get().mustChangePassword,
          });
        } catch (error: any) {
          if (error?.response?.status === 401 || error?.response?.status === 403) {
            await get().logout();
          }
          set({ isLoading: false });
        }
      },

      setMustChangePassword: (val) => set({ mustChangePassword: val }),
    }),
    {
      name: 'sipp-auth',
      partialize: (state) => ({
        token: state.token,
        mustChangePassword: state.mustChangePassword,
      }),
    }
  )
);