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
}

export interface PengaturanData {
  logo_url: string;
  logo_path: string;
  kontak: Kontak;
  beranda: BerandaSettings;
  running_text: RunningText;
  kepala_badan: KepalaBadan;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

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