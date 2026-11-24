// src/components/admin/DokumenModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, UploadCloud, Trash2, FileText, AlertTriangle, Loader2 } from 'lucide-react';
import { getDokumenByLayanan, uploadDokumen, deleteDokumen } from '@/lib/api/dokumen';
import toast from 'react-hot-toast';

interface DokumenModalProps {
  isOpen: boolean;
  onClose: () => void;
  layananId: string;
  layananJudul: string;
}

export default function DokumenModal({ isOpen, onClose, layananId, layananJudul }: DokumenModalProps) {
  const [dokumen, setDokumen] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [jenis, setJenis] = useState('SOP'); 
  const [file, setFile] = useState<File | null>(null);

  //  State untuk Modal Konfirmasi Hapus
  const [docToDelete, setDocToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDokumen = async () => {
    if (!layananId) return;
    setLoading(true);
    try {
      const data = await getDokumenByLayanan(layananId);
      setDokumen(data || []);
    } catch (error) {
      toast.error('Gagal memuat dokumen');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDokumen();
      setFile(null);
    }
  }, [isOpen, layananId]);

  if (!isOpen) return null;

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error('Pilih file terlebih dahulu');

    setUploading(true);
    const formData = new FormData();
    formData.append('layanan_info_id', layananId);
    formData.append('jenis', jenis);
    formData.append('file', file);

    try {
      await uploadDokumen(formData);
      toast.success('Dokumen berhasil diunggah');
      setFile(null); 
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      fetchDokumen(); 
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal upload dokumen');
    } finally {
      setUploading(false);
    }
  };

  // Fungsi Hapus dipisah menjadi 2: Buka modal & Eksekusi
  const handleDeleteClick = (doc: any) => {
    setDocToDelete(doc);
  };

  const executeDelete = async () => {
    if (!docToDelete) return;
    setIsDeleting(true);
    try {
      await deleteDokumen(docToDelete.id);
      toast.success('Dokumen berhasil dihapus');
      setDocToDelete(null);
      fetchDokumen();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menghapus dokumen');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-4xl shadow-xl relative max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Kelola Dokumen — {layananJudul}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={24} /></button>
        </div>
        
        <div className="p-8 space-y-8">
          {/* Form Upload (Tidak Diubah) */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
            <h3 className="font-bold text-sm text-gray-800 mb-4 flex items-center gap-2">
              <UploadCloud size={18}/> Tambah Dokumen
            </h3>
            <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 items-center">
              <select 
                value={jenis} 
                onChange={(e) => setJenis(e.target.value)} 
                className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full md:w-64 focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="SOP">SOP</option>
                <option value="Standar Pelayanan">Standar Pelayanan</option>
                <option value="Maklumat Pelayanan">Maklumat Pelayanan</option>
              </select>
              
              <div className="flex-1 w-full border border-gray-300 rounded-lg px-4 py-2 bg-white flex items-center text-sm relative overflow-hidden">
                <input 
                  id="file-upload"
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setFile(e.target.files?.[0] || null)} 
                  className="w-full text-gray-500 file:mr-4 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer" 
                />
              </div>
              
              <button 
                type="submit" 
                disabled={uploading} 
                className="w-full md:w-auto bg-primary-700 hover:bg-primary-800 text-white px-8 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 whitespace-nowrap transition"
              >
                {uploading ? 'Loading...' : '+ Tambah'}
              </button>
            </form>
            <p className="text-xs text-gray-500 mt-3">Format didukung: PDF, DOCX. File akan disimpan setelah backend terhubung.</p>
          </div>


          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-white border-b border-gray-200 text-gray-700 font-bold">
                <tr>
                  <th className="px-6 py-4">Jenis</th>
                  <th className="px-6 py-4">Nama File</th>
                  <th className="px-6 py-4 text-center">Unduhan</th>
                  <th className="px-6 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="text-center py-8 text-gray-500">Memuat dokumen...</td></tr>
                ) : dokumen.length > 0 ? (
                  dokumen.map((doc) => (
                    <tr key={doc.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                      <td className="px-6 py-4 text-gray-600">{doc.jenis}</td>
                      <td className="px-6 py-4 text-gray-800">
                        <div className="flex items-center gap-2 font-medium">
                          <FileText size={16} className="text-primary-500" /> 
                          {doc.nama_file}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center text-gray-600">{doc.jumlah_unduhan || 0}</td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => handleDeleteClick(doc)} className="text-danger-500 hover:text-danger-700 p-2 bg-danger-50 rounded-md transition">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={4} className="text-center py-12 text-gray-500 text-sm">Belum ada dokumen yang diunggah.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* mODAL KONFIRMASI HAPUS  */}
      {docToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-danger-50 text-danger-600">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-base font-bold text-gray-900">Hapus Dokumen?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus dokumen <strong>{docToDelete.nama_file}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setDocToDelete(null)} 
                disabled={isDeleting} 
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Batal
              </button>
              <button 
                onClick={executeDelete} 
                disabled={isDeleting} 
                className="px-4 py-2 text-sm font-medium text-white rounded-lg bg-danger-600 hover:bg-danger-700 flex items-center gap-2"
              >
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : null}
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}