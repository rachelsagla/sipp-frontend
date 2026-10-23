import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getMeApi } from '@/lib/api/auth';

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
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true, // Awalnya loading
      
      login: (token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sipp_token', token); // Simpan token untuk Axios
        }
        set({ token, user: null }); // User akan diambil via fetchUser
      },
      
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('sipp_token');
        }
        set({ user: null, token: null });
      },
      
      fetchUser: async () => {
        const token = get().token || (typeof window !== 'undefined' ? localStorage.getItem('sipp_token') : null);
        
        if (!token) {
          set({ isLoading: false, user: null });
          return;
        }

        try {
          set({ isLoading: true });
          const userData = await getMeApi();
          set({ user: userData, isLoading: false });
        } catch (error) {
          // Jika token expired atau error, logout
          get().logout();
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'sipp-auth', // Nama key di localStorage
      partialize: (state) => ({ token: state.token }), // HANYA simpan token, bukan user
    }
  )
);