// src/components/admin/user/ConfirmActionModal.tsx
'use client';

import { AlertTriangle, Loader2, Power, RotateCcw, Trash2 } from 'lucide-react';

interface ConfirmActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
  title: string;
  description: string;
  actionType: 'danger' | 'warning' | 'primary';
  actionText: string;
}

export default function ConfirmActionModal({
  isOpen, onClose, onConfirm, isLoading, title, description, actionType, actionText
}: ConfirmActionModalProps) {
  if (!isOpen) return null;

  // Konfigurasi warna berdasarkan tipe aksi
  const config = {
    danger: { icon: Trash2, bg: 'bg-danger-50', text: 'text-danger-600', btn: 'bg-danger-600 hover:bg-danger-700' },
    warning: { icon: Power, bg: 'bg-warning-50', text: 'text-warning-600', btn: 'bg-warning-600 hover:bg-warning-700' },
    primary: { icon: RotateCcw, bg: 'bg-primary-50', text: 'text-primary-600', btn: 'bg-primary-700 hover:bg-primary-800' },
  };

  const style = config[actionType];
  const Icon = style.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200 p-6 text-center">
        <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${style.bg} ${style.text}`}>
          <Icon size={32} />
        </div>
        
        <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-6">{description}</p>
        
        <div className="flex justify-center gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 w-full"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg w-full disabled:opacity-70 ${style.btn}`}
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : actionText}
          </button>
        </div>
      </div>
    </div>
  );
}