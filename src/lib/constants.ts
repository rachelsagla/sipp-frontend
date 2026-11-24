// src/lib/constants.ts
import {
  CheckCircle2,
  CircleX,
  TriangleAlert,
  Info,
  Loader2,
  type LucideIcon,
} from 'lucide-react';

/* TOAST CONFIG */
export type ToastVariant = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface ToastConfig {
  icon: LucideIcon;
  iconBg: string;    // background lingkaran pastel
  iconColor: string; // warna ikon
  accent: string;    // border kiri / aksen
  duration: number;  // ms
  defaultTitle: string;
}

export const TOAST_CONFIG: Record<ToastVariant, ToastConfig> = {
  success: {
    icon: CheckCircle2,
    iconBg: 'bg-success-50',
    iconColor: 'text-success-600',
    accent: 'border-l-success-500',
    duration: 4000,
    defaultTitle: 'Berhasil!',
  },
  error: {
    icon: CircleX,
    iconBg: 'bg-danger-50',
    iconColor: 'text-danger-600',
    accent: 'border-l-danger-500',
    duration: 6000,
    defaultTitle: 'Terjadi Kesalahan!',
  },
  warning: {
    icon: TriangleAlert,
    iconBg: 'bg-warning-50',
    iconColor: 'text-warning-600',
    accent: 'border-l-warning-500',
    duration: 6000,
    defaultTitle: 'Perhatian!',
  },
  info: {
    icon: Info,
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-700',
    accent: 'border-l-primary-600',
    duration: 4500,
    defaultTitle: 'Informasi',
  },
  loading: {
    icon: Loader2,
    iconBg: 'bg-gray-100',
    iconColor: 'text-gray-600',
    accent: 'border-l-gray-400',
    duration: Infinity,
    defaultTitle: 'Memproses...',
  },
};

/* CHART COLORS (Recharts) */
export const CHART_COLORS = {
  primary: ['#1d4ed8', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'],
  categorical: ['#1d4ed8', '#10b981', '#faad14', '#f43f5e', '#8b5cf6', '#06b6d4'], // Ganti hijau & merah ke Emerald & Rose
  success: '#10b981', // EMERALD (Hijau Modern)
  danger: '#f43f5e',  // ROSE (Merah Modern)
  warning: '#faad14',
  info: '#3b82f6',
  grid: '#e5e7eb',
  axis: '#6b7280',
} as const; 