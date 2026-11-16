export type Role = 'superadmin' | 'admin' | 'operator';

export interface Bidang {
  id: string;
  nama_bidang: string;
}

export interface User {
  id: string;
  nip: string;
  name: string;
  role: Role;
  bidang_id: string | null;
  bidang: Bidang | null;
  is_active: boolean;
  must_change_password: boolean;
  last_login_at: string | null;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface BerandaData {
  pengaduan: {
    total: number;
    baru: number;
    diproses?: number;
    selesai?: number;
  };
  survei: {
    responden: number;
    periode: string;
  };
  pegawai: {
    jumlah: number;
  };
  kontak: {
    jam_layanan: string;
    hari: string;
    alamat: string;
    telepon: string;
    email: string;
  };
  ikm: { nilai: number; mutu: string };
  ipkp: { nilai: number; mutu: string };
  ipak: { nilai: number; mutu: string };
  running_text?: string;
}