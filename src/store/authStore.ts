// src/store/authStore.ts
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
        set({ token, user: null, mustChangePassword, isLoading: false });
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
        set({ user: null, token: null, mustChangePassword: false, isLoading: false });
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
          
          // getProfile() mengembalikan data langsung
          const response = await getProfile();
          
          // 👇 PERBAIKAN TIPE: Casting ke any agar TS tidak protes
          const userData = response as any;

          // 👇 SESUAI DOCS: Flag must_change_password ada di root response
          const mustChange = userData?.must_change_password === true;

          set({
            user: userData as User, // Cast ke User agar sesuai tipe
            isLoading: false,
            mustChangePassword: mustChange,
          });
        } catch (error: any) {
          if (error?.response?.status === 401 || error?.response?.status === 403) {
            await get().logout();
          } else {
            set({ isLoading: false });
          }
        }
      },

      setMustChangePassword: (val) => set({ mustChangePassword: val }),
    }),
    {
      name: 'sipp-auth',
      partialize: (state) => ({
        token: state.token,
        // Jangan simpan mustChangePassword di localStorage
        // agar selalu di-fetch fresh dari API
      }),
    }
  )
);