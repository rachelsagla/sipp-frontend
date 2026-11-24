// src/lib/toast.tsx
'use client';

import toast from 'react-hot-toast';
import ToastCard, { ToastVariant } from '@/components/ui/ToastCard';

export interface ShowToastOptions {
  id?: string; // <-- Tambahan agar support loading
  title?: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

type Variant = 'success' | 'error' | 'warning' | 'info' | 'loading'; // <-- Tambah 'loading'

const defaultTitles: Record<string, string> = {
  success: 'Berhasil!',
  error: 'Terjadi Kesalahan!',
  warning: 'Perhatian!',
  info: 'Informasi',
  loading: 'Memproses...',
};

// Fungsi build dipertahankan sesuai kodemu
function build(variant: Variant) {
  return (opts: ShowToastOptions) => {
    // Tambahkan id di destructuring
    const { id, title, message, duration, action, secondaryAction } = opts;
    
    // Konfigurasi default durasi
    const defaultDuration = 
      variant === 'error' ? 6000 : 
      variant === 'warning' ? 6000 : 
      variant === 'info' ? 4500 : 
      variant === 'loading' ? Infinity : 4000;
      
    const toastDuration = duration ?? defaultDuration;

    switch (variant) {
      case 'success':
        return toast.custom(
          (t) => (
            <ToastCard 
              t={t} 
              variant="success" 
              title={title || defaultTitles[variant]} 
              message={message} 
              action={action} 
              secondaryAction={secondaryAction}
            />
          ),
          { id, duration: toastDuration } // <-- Masukkan ID di sini
        );

      case 'error':
        return toast.custom(
          (t) => (
            <ToastCard 
              t={t} 
              variant="error" 
              title={title || defaultTitles[variant]} 
              message={message} 
              action={action} 
              secondaryAction={secondaryAction}
            />
          ),
          { id, duration: toastDuration } // <-- Masukkan ID di sini
        );

      case 'warning':
        return toast.custom(
          (t) => (
            <ToastCard 
              t={t} 
              variant="warning" 
              title={title || defaultTitles[variant]} 
              message={message} 
              action={action} 
              secondaryAction={secondaryAction}
            />
          ),
          { id, duration: toastDuration } // <-- Masukkan ID di sini
        );

      case 'info':
        return toast.custom(
          (t) => (
            <ToastCard 
              t={t} 
              variant="info" 
              title={title || defaultTitles[variant]} 
              message={message} 
              action={action} 
              secondaryAction={secondaryAction}
            />
          ),
          { id, duration: toastDuration } // <-- Masukkan ID di sini
        );

      case 'loading':
        // Khusus loading, kita pakai toast.loading bawaan agar ada spinner berputar
        return toast.loading(message, { id, duration: toastDuration });
    }
  };
}

export const showToast = {
  success: build('success'),
  error: build('error'),
  warning: build('warning'),
  info: build('info'),
  loading: build('loading'), // <-- Ekspos fungsi loading
};