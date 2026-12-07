import api from '@/lib/axios';

// --- INTERFACES (Sesuai Dokumen API) ---

export interface Kontak {
  alamat: string;
  telepon: string;
  email: string;
  jam: string;
}

export interface BerandaSettings {
  jumlah_pegawai: number;
  kartu_pengaduan: boolean;
  kartu_survei: boolean;
  kartu_pegawai: boolean;
  kartu_kontak: boolean;
}

export interface RunningText {
  teks: string;
  aktif: boolean;
}

export interface KepalaBadan {
  nama: string;
  nip: string;
  jabatan?: string;
  pangkat?: string;
}

export interface PengaturanData {
  logo_url: string;
  logo_path: string;
  kop_surat_url?: string;
  logo_bkpsdm_url?: string;
  logo_bsre_url?: string;
  kontak: Kontak;
  beranda: BerandaSettings;
  running_text: RunningText;
  kepala_badan: KepalaBadan;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// Jenis aset PDF
export type JenisAsetPdf = 'kop' | 'bkpsdm' | 'bsre';

// Payload untuk Update Pengaturan (PUT)
export interface UpdatePengaturanPayload {
  kontak_alamat?: string;
  kontak_telepon?: string;
  kontak_email?: string;
  kontak_jam?: string;
  jumlah_pegawai?: number;
  kartu_pengaduan?: boolean;
  kartu_survei?: boolean;
  kartu_pegawai?: boolean;
  kartu_kontak?: boolean;
  kepala_badan_nama?: string;
  kepala_badan_nip?: string;
  kepala_badan_jabatan?: string;
  kepala_badan_pangkat?: string;
}

// Payload untuk Update Running Text (POST)
export interface UpdateRunningTextPayload {
  running_text: string;
  running_text_aktif: boolean;
}

// --- API FUNCTIONS ---

/**
 * GET /admin/pengaturan
 * Mengambil semua pengaturan sistem (termasuk data sensitif seperti kepala_badan)
 */
export const fetchPengaturan = async (): Promise<ApiResponse<PengaturanData>> => {
  const response = await api.get<ApiResponse<PengaturanData>>('/admin/pengaturan');
  return response.data;
};

/**
 * PUT /admin/pengaturan
 * Memperbarui pengaturan umum (kontak, jumlah pegawai, toggle kartu, kepala badan)
 */
export const updatePengaturan = async (payload: UpdatePengaturanPayload): Promise<ApiResponse<PengaturanData>> => {
  const response = await api.put<ApiResponse<PengaturanData>>('/admin/pengaturan', payload);
  return response.data;
};

/**
 * POST /admin/pengaturan/logo
 * Upload logo instansi (multipart/form-data)
 */
export const uploadLogo = async (file: File): Promise<ApiResponse<{ logo_url: string; logo_path: string }>> => {
  const formData = new FormData();
  formData.append('logo', file);
  
  const response = await api.post<ApiResponse<{ logo_url: string; logo_path: string }>>(
    '/admin/pengaturan/logo', 
    formData, 
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

/**
 * DELETE /admin/pengaturan/logo
 * Menghapus logo instansi
 */
export const deleteLogo = async (): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>('/admin/pengaturan/logo');
  return response.data;
};

/**
 * POST /admin/pengaturan/running-text
 * Memperbarui running text dan status aktifnya
 */
export const updateRunningText = async (payload: UpdateRunningTextPayload): Promise<ApiResponse<{ running_text: string; running_text_aktif: boolean }>> => {
  const response = await api.post<ApiResponse<{ running_text: string; running_text_aktif: boolean }>>(
    '/admin/pengaturan/running-text', 
    payload
  );
  return response.data;
};

/**
 * POST /admin/pengaturan/aset-pdf
 * Upload aset PDF (kop surat, logo BKPSDM, logo BSrE).
 * Content-Type multipart di-set eksplisit (sama seperti uploadLogo) karena instance axios
 * punya default JSON, yang membuat FormData diubah jadi JSON dan file hilang.
 */
export const uploadAsetPdf = async (
  jenis: JenisAsetPdf,
  file: File
): Promise<ApiResponse<{ jenis: JenisAsetPdf; url: string; path: string }>> => {
  const formData = new FormData();
  formData.append('jenis', jenis);
  formData.append('file', file);

  const response = await api.post<ApiResponse<{ jenis: JenisAsetPdf; url: string; path: string }>>(
    '/admin/pengaturan/aset-pdf',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

/**
 * DELETE /admin/pengaturan/aset-pdf?jenis={jenis}
 * Menghapus aset PDF sesuai jenis
 */
export const deleteAsetPdf = async (jenis: JenisAsetPdf): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>('/admin/pengaturan/aset-pdf', {
    params: { jenis },
  });
  return response.data;
};
