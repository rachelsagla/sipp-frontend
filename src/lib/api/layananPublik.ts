//src\lib\api\layananPublik.ts
import api from '@/lib/axios';

// 1. Ambil Kategori
export async function getKategoriPublik() {
  const res = await api.get('/public/kategori-layanan');
  return res.data.data;
}

// 2. Ambil Daftar Layanan (Bisa kirim search / kategori_id)
export async function getLayananPublik(params?: { search?: string; kategori_id?: string }) {
  const res = await api.get('/public/layanan', { params });
  return res.data.data;
}

// 3. Ambil Detail Layanan
export async function getDetailLayanan(id: string) {
  const res = await api.get(`/public/layanan/${id}`);
  return res.data.data;
}

// 4. Unduh Dokumen - PERBAIKAN: Tambahkan responseType 'blob'
export async function unduhDokumen(dokumenId: string) {
  const res = await api.get(`/public/dokumen/${dokumenId}/unduh`, {
    responseType: 'blob', // Wajib jika backend langsung mengirim file
  });
  return res; // Kembalikan response utuh agar bisa dicek di komponen
}