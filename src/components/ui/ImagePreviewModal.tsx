// src/components/ui/ImagePreviewModal.tsx
'use client';

import { X } from 'lucide-react';

export interface ImagePreviewModalProps {
  src: string | null;
  alt?: string;
  onClose: () => void;
}

export default function ImagePreviewModal({
  src,
  alt = 'Preview',
  onClose,
}: ImagePreviewModalProps) {
  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={alt}
    >
      <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center">
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute -top-12 right-0 md:-right-12 p-2 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
        <img
          src={src}
          alt={alt}
          className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl cursor-default"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
}