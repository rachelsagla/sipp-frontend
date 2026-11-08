'use client';

import { useState, useEffect } from 'react';
import { X, UploadCloud, Trash2, FileText } from 'lucide-react';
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

  const handleDelete = async (id: string) => {
    if (confirm('Yakin ingin menghapus dokumen ini?')) {
      try {
        await deleteDokumen(id);
        toast.success('Dokumen berhasil dihapus');
        fetchDokumen();
      } catch (error) {
        toast.error('Gagal menghapus dokumen');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      {/* max-w-4xl membuat modal lebih lebar */}
      <div className="bg-white rounded-xl w-full max-w-4xl shadow-xl relative max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Kelola Dokumen — {layananJudul}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={24} /></button>
        </div>
        
        <div className="p-8 space-y-8">
          {/* Form Upload */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
            <h3 className="font-bold text-sm text-gray-800 mb-4 flex items-center gap-2">
              <UploadCloud size={18}/> Tambah Dokumen
            </h3>
            <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 items-center">
              <select 
                value={jenis} 
                onChange={(e) => setJenis(e.target.value)} 
                className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full md:w-64 focus:ring-2 focus:ring-blue-500 bg-white"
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
                  className="w-full text-gray-500 file:mr-4 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" 
                />
              </div>
              
              <button 
                type="submit" 
                disabled={uploading} 
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 whitespace-nowrap transition"
              >
                {uploading ? 'Loading...' : '+ Tambah'}
              </button>
            </form>
            <p className="text-xs text-gray-500 mt-3">Format didukung: PDF, DOCX. File akan disimpan setelah backend terhubung.</p>
          </div>

          {/* Tabel Dokumen */}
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
                          <FileText size={16} className="text-blue-500" /> 
                          {doc.nama_file}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center text-gray-600">{doc.jumlah_unduhan || 0}</td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => handleDelete(doc.id)} className="text-red-500 hover:text-red-700 p-2 bg-red-50 rounded-md transition">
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
    </div>
  );
}