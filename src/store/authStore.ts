import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getProfile } from '@/lib/api/auth';
import api from '@/lib/axios';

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
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true, 
      
      login: (token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sipp_token', token); 
        }
        set({ token, user: null }); 
      },
      
      logout: async () => {
        const token = get().token || (typeof window !== 'undefined' ? localStorage.getItem('sipp_token') : null);
        
        if (token) {
          try {
            await api.post('/auth/logout'); 
          } catch (error: any) {
            if (error.response?.status !== 401) {
              console.error("Gagal logout dari server:", error);
            }
          }
        }

        if (typeof window !== 'undefined') {
          localStorage.removeItem('sipp_token');
          localStorage.removeItem('sipp_user');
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
          const userData = await getProfile();
          set({ user: userData, isLoading: false });
        } catch (error: any) {
          if (error.response?.status === 401 || error.response?.status === 403) {
            await get().logout(); 
          }
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'sipp-auth',
      partialize: (state) => ({ token: state.token }), 
    }
  )
);