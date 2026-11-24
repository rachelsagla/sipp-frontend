// src/components/ui/ToastCard.tsx
'use client';

import { CheckCircle2, CircleX, TriangleAlert, Info, X } from 'lucide-react';
import toast, { Toast } from 'react-hot-toast';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastCardProps {
  t: Toast;
  variant: ToastVariant;
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

const config = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-success-500',
    iconBg: 'bg-success-50',
  },
  error: {
    icon: CircleX,
    iconColor: 'text-danger-500',
    iconBg: 'bg-danger-50',
  },
  warning: {
    icon: TriangleAlert,
    iconColor: 'text-warning-500',
    iconBg: 'bg-warning-50',
  },
  info: {
    icon: Info,
    iconColor: 'text-primary-500',
    iconBg: 'bg-primary-50',
  },
};

export default function ToastCard({
  t,
  variant,
  title,
  message,
  action,
  secondaryAction,
}: ToastCardProps) {
  const { icon: Icon, iconColor, iconBg } = config[variant];

  return (
    <div
      className={`${
        t.visible ? 'animate-enter' : 'animate-leave'
      } max-w-[420px] w-full bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl pointer-events-auto flex items-start p-5 gap-4 ring-1 ring-black/5 relative`}
    >
      {/* Ikon Kiri (Lebih Besar) */}
      <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${iconBg}`}>
        <Icon className={iconColor} size={22} />
      </div>

      {/* Konten Kanan */}
      <div className="flex-1 w-0">
        <div className="flex items-start justify-between">
          <p className="text-[15px] font-semibold text-gray-900 leading-snug pr-4">{title}</p>
          
          {/* Tombol Close */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toast.remove(t.id); // Menggunakan remove agar langsung hilang
            }}
            className="absolute top-4 right-4 p-1.5 z-10 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all cursor-pointer"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Deskripsi (Lebih Lega) */}
        {message && (
          <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">
            {message}
          </p>
        )}

        {/* Tombol Aksi (Lebih Jelas) */}
        {(action || secondaryAction) && (
          <div className="mt-4 flex items-center gap-5">
            {action && (
              <button
                type="button"
                onClick={() => {
                  action.onClick();
                  toast.remove(t.id);
                }}
                className="text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                {action.label}
              </button>
            )}
            {secondaryAction && (
              <button
                type="button"
                onClick={() => {
                  secondaryAction.onClick();
                  toast.remove(t.id);
                }}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                {secondaryAction.label}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}