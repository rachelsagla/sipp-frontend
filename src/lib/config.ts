export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

// HAPUS '/api' DI BAGIAN BELAKANG
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const APP_NAME =
  process.env.NEXT_PUBLIC_APP_NAME || 'SIPP BKPSDM'; 