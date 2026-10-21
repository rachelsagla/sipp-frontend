'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface LayananFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; 
  onSubmit: (data: { judul: string; deskripsi: string }) => void; // Tambahan props
}

export default function LayananFormModal({ isOpen, onClose, initialData, onSubmit }: LayananFormModalProps) {
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  useEffect(() => {
    if (initialData) {
      setJudul(initialData.judul || '');
      setDeskripsi(initialData.deskripsi || '');
    } else {
      setJudul('');
      setDeskripsi('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ judul, deskripsi }); // Kirim data ke parent
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700">
          <X size={20} />
        </button>
        
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {initialData ? 'Edit Layanan' : 'Tambah Layanan Baru'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Layanan</label>
            <input 
              type="text" 
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" 
              placeholder="Contoh: Kenaikan Pangkat" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Singkat</label>
            <textarea 
              rows={3} 
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" 
              placeholder="Penjelasan singkat..."
            ></textarea>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">
              Batal
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}