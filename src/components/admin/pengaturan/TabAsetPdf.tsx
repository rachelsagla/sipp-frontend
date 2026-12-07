// src/components/admin/pengaturan/TabAsetPdf.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader2, Upload, Trash2 } from 'lucide-react';
import { showToast } from '@/lib/toast';
import {
  fetchPengaturan,
  uploadAsetPdf,
  deleteAsetPdf,
  type JenisAsetPdf,
} from '@/lib/api/pengaturan';

type AsetConfig = {
  jenis: JenisAsetPdf;
  label: string;
  deskripsi: string;
  accept: string;
  allowedTypes: string[];
  maxMB: number;
  hint: string;
};

const ASET_LIST: AsetConfig[] = [
  {
    jenis: 'kop',
    label: 'Kop Surat',
    deskripsi: 'Dipakai sebagai kop di bagian atas dokumen PDF.',
    accept: 'image/png,image/jpeg',
    allowedTypes: ['image/png', 'image/jpeg'],
    maxMB: 2,
    hint: 'PNG / JPG / JPEG, maksimal 2 MB',
  },
  {
    jenis: 'bkpsdm',
    label: 'Logo BKPSDM',
    deskripsi: 'Logo instansi yang dicetak di dokumen PDF.',
    accept: 'image/png',
    allowedTypes: ['image/png'],
    maxMB: 1,
    hint: 'Wajib PNG transparan, maksimal 1 MB',
  },
  {
    jenis: 'bsre',
    label: 'Logo BSrE',
    deskripsi: 'Logo BSrE yang dicetak di dokumen PDF.',
    accept: 'image/png',
    allowedTypes: ['image/png'],
    maxMB: 1,
    hint: 'Wajib PNG transparan, maksimal 1 MB',
  },
];

const URL_KEY: Record<JenisAsetPdf, 'kop_surat_url' | 'logo_bkpsdm_url' | 'logo_bsre_url'> = {
  kop: 'kop_surat_url',
  bkpsdm: 'logo_bkpsdm_url',
  bsre: 'logo_bsre_url',
};

export default function TabAsetPdf() {
  const [isLoading, setIsLoading] = useState(true);
  const [urls, setUrls] = useState<Record<JenisAsetPdf, string>>({
    kop: '',
    bkpsdm: '',
    bsre: '',
  });
  const [busy, setBusy] = useState<Record<JenisAsetPdf, boolean>>({
    kop: false,
    bkpsdm: false,
    bsre: false,
  });
  const inputRefs = useRef<Record<JenisAsetPdf, HTMLInputElement | null>>({
    kop: null,
    bkpsdm: null,
    bsre: null,
  });

  // 1. Fetch Data saat komponen dimuat
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPengaturan();
        const data = response?.data;
        setUrls({
          kop: data?.[URL_KEY.kop] || '',
          bkpsdm: data?.[URL_KEY.bkpsdm] || '',
          bsre: data?.[URL_KEY.bsre] || '',
        });
      } catch (error) {
        showToast.error({ message: 'Gagal memuat aset PDF' });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const setBusyFor = (jenis: JenisAsetPdf, value: boolean) =>
    setBusy((prev) => ({ ...prev, [jenis]: value }));

  // 2. Handle Upload
  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    config: AsetConfig
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!config.allowedTypes.includes(file.type)) {
      showToast.error({ message: `Format file tidak sesuai. ${config.hint}` });
      return;
    }
    if (file.size > config.maxMB * 1024 * 1024) {
      showToast.error({ message: `Ukuran file melebihi ${config.maxMB} MB` });
      return;
    }

    setBusyFor(config.jenis, true);
    try {
      const response = await uploadAsetPdf(config.jenis, file);
      setUrls((prev) => ({ ...prev, [config.jenis]: response?.data?.url || '' }));
      showToast.success({ message: response?.message || `${config.label} berhasil diunggah` });
    } catch (error: any) {
      const errors = error?.response?.data?.errors;
      const firstError = errors ? (Object.values(errors)[0] as string[])?.[0] : null;
      showToast.error({
        message: firstError || error?.response?.data?.message || `Gagal mengunggah ${config.label}`,
      });
    } finally {
      setBusyFor(config.jenis, false);
    }
  };

  // 3. Handle Hapus
  const handleDelete = async (config: AsetConfig) => {
    if (!window.confirm(`Hapus ${config.label}?`)) return;

    setBusyFor(config.jenis, true);
    try {
      const response = await deleteAsetPdf(config.jenis);
      setUrls((prev) => ({ ...prev, [config.jenis]: '' }));
      showToast.success({ message: response?.message || `${config.label} berhasil dihapus` });
    } catch (error: any) {
      showToast.error({
        message: error?.response?.data?.message || `Gagal menghapus ${config.label}`,
      });
    } finally {
      setBusyFor(config.jenis, false);
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-700" />
        <p>Memuat aset PDF...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h2 className="text-base font-semibold text-gray-800">Aset PDF</h2>
        <p className="text-sm text-gray-500">
          Kop surat dan logo yang dipakai saat sistem mencetak dokumen PDF.
        </p>
      </div>

      {/* Kartu Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {ASET_LIST.map((config) => {
          const url = urls[config.jenis];
          const isBusy = busy[config.jenis];

          return (
            <div
              key={config.jenis}
              className="flex flex-col rounded-xl border border-gray-200 bg-white p-4"
            >
              <h3 className="text-sm font-semibold text-gray-800">{config.label}</h3>
              <p className="text-xs text-gray-500 mt-0.5 mb-3">{config.deskripsi}</p>

              {/* Preview */}
              <div className="flex items-center justify-center h-36 rounded-lg border border-dashed border-gray-300 bg-gray-50 overflow-hidden">
                {url ? (
                  <img
                    src={url}
                    alt={config.label}
                    className="max-h-full max-w-full object-contain p-2"
                  />
                ) : (
                  <span className="text-xs text-gray-400">Belum ada file</span>
                )}
              </div>

              <p className="text-xs text-gray-500 mt-2">{config.hint}</p>

              <input
                ref={(el) => {
                  inputRefs.current[config.jenis] = el;
                }}
                type="file"
                accept={config.accept}
                className="hidden"
                onChange={(e) => handleFileChange(e, config)}
              />

              {/* Tombol */}
              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => inputRefs.current[config.jenis]?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {isBusy ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Upload size={16} />
                  )}
                  {url ? 'Ganti' : 'Unggah'}
                </button>
                {url && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(config)}
                    className="inline-flex items-center justify-center px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:text-red-600 hover:border-red-300 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    aria-label={`Hapus ${config.label}`}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
