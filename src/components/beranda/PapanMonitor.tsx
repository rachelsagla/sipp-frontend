// src/components/beranda/PapanMonitor.tsx
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { RefreshCw, AlertCircle, Inbox, Search, X } from 'lucide-react';
import api from '@/lib/axios';

const POLL_INTERVAL_MS = 60_000; // 1 menit

interface TrackingItem {
  no_tiket: string;
  nip: string;
  nama: string;
  nama_layanan: string;
  unit_kerja: string;
  tanggal: string;
  status: string;
}

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* Status dari API ditampilkan apa adanya. Warna ditentukan berdasarkan */
/* kata kunci pada teks status (case-insensitive).                     */
/* ------------------------------------------------------------------ */
type StatusTone = 'proses' | 'selesai' | 'perbaikan' | 'lainnya';

const TONES: Record<StatusTone, { pill: string; dot: string }> = {
  proses: { pill: 'bg-warning-50 text-warning-700 border-warning-500/30', dot: 'bg-warning-500' },
  selesai: { pill: 'bg-success-50 text-success-700 border-success-500/30', dot: 'bg-success-600' },
  perbaikan: { pill: 'bg-danger-50 text-danger-700 border-danger-500/30', dot: 'bg-danger-500' },
  lainnya: { pill: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400' },
};

function getStatusTone(raw: string): StatusTone {
  const s = (raw || '').toLowerCase();
  if (s.includes('selesai') || s.includes('terbit') || s.includes('setuju')) return 'selesai';
  if (s.includes('tolak') || s.includes('gagal') || s.includes('perbaikan') || s.includes('revisi'))
    return 'perbaikan';
  if (
    s.includes('proses') ||
    s.includes('diajukan') ||
    s.includes('registrasi') ||
    s.includes('verifikasi') ||
    s.includes('menunggu') ||
    s.includes('konfirmasi')
  )
    return 'proses';
  return 'lainnya';
}

/* ------------------------------------------------------------------ */
/* Format                                                              */
/* ------------------------------------------------------------------ */
const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
};

function StatusPill({ status }: { status: string }) {
  const tone = TONES[getStatusTone(status)];
  return (
    <span
      className={`inline-flex max-w-[260px] items-start gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold leading-snug ${tone.pill}`}
      title={status}
    >
      <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} />
      <span className="break-words whitespace-normal">{status || '-'}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen utama                                                      */
/* ------------------------------------------------------------------ */
export default function PapanMonitor() {
  const [items, setItems] = useState<TrackingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<StatusTone | 'semua'>('semua');
  const [query, setQuery] = useState('');

  const mountedRef = useRef(true);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const { data } = await api.get('/public/tracking-pilkb', {
        headers: { Accept: 'application/json' },
      });
      if (!mountedRef.current) return;

      if (data?.success) {
        setItems(data.data || []);
        setError('');
      } else {
        setError(data?.message || 'Gagal memuat data tracking.');
      }
    } catch (e: any) {
      if (!mountedRef.current) return;
      const status = e?.response?.status;
      if (status === 429) setError('Terlalu banyak permintaan. Coba lagi dalam 60 detik.');
      else if (status === 502 || status === 503) setError('Layanan tracking sedang tidak tersedia.');
      else if (!e?.response) setError('Periksa koneksi internet.');
      else setError('Gagal memuat data tracking.');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();

    pollRef.current = setInterval(() => {
      if (!document.hidden) fetchData(true);
    }, POLL_INTERVAL_MS);

    const onVis = () => {
      if (!document.hidden) fetchData(true);
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      mountedRef.current = false;
      if (pollRef.current) clearInterval(pollRef.current);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [fetchData]);

  const counts = useMemo(() => {
    const c: Record<StatusTone, number> = { proses: 0, selesai: 0, perbaikan: 0, lainnya: 0 };
    items.forEach((it) => {
      c[getStatusTone(it.status)] += 1;
    });
    return c;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (filter !== 'semua' && getStatusTone(it.status) !== filter) return false;
      if (!q) return true;
      return [it.no_tiket, it.nama, it.nip, it.unit_kerja, it.nama_layanan]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [items, filter, query]);

  const resetFilter = () => {
    setFilter('semua');
    setQuery('');
  };

  const pct = (n: number) => `${Math.round((n / (items.length || 1)) * 100)}% dari total`;
  const tiles: { key: StatusTone | 'semua'; label: string; value: number; badge: string; edge: string }[] = [
    { key: 'semua', label: 'Total permohonan', value: items.length, badge: 'permohonan terbaru', edge: 'border-l-primary-700' },
    { key: 'proses', label: 'Dalam proses', value: counts.proses, badge: pct(counts.proses), edge: 'border-l-primary-700' },
    { key: 'selesai', label: 'Selesai', value: counts.selesai, badge: pct(counts.selesai), edge: 'border-l-primary-700' },
    ...(counts.perbaikan > 0
      ? [{ key: 'perbaikan' as const, label: 'Perlu perbaikan', value: counts.perbaikan, badge: pct(counts.perbaikan), edge: 'border-l-danger-500' }]
      : []),
  ];

  return (
    <section className="container mx-auto px-4 py-8" aria-busy={loading}>
      {/* Judul tengah, di bawah Portal Aplikasi dan di atas papan */}
      <h2 className="mb-2 text-center text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
        Lacak Berkas PILKB
      </h2>
      <div className="mx-auto mb-6 h-1 w-12 rounded-full bg-primary-700" />

      {/* Pencarian (di bawah judul, di luar kartu) */}
      {!loading && items.length > 0 && (
        <div className="group relative mx-auto mb-6 w-full sm:max-w-lg">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-primary-700"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tiket, pemohon, unit, atau layanan"
            aria-label="Cari permohonan"
            className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-11 text-sm text-gray-800 placeholder:text-gray-400 transition-all hover:bg-gray-100/70 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-gray-200 text-gray-600 transition-colors hover:bg-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)] md:p-8">
        {/* Header kartu */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-gray-900 md:text-2xl">
              Papan Monitor Permohonan
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Status berkas kepegawaian dari PILKB. Nama dan NIP pemohon disamarkan.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary-200 bg-white px-3 py-2 text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-50"
              title="Perbarui sekarang"
            >
              <RefreshCw size={13} className={refreshing ? 'motion-safe:animate-spin' : ''} />
              <span className="hidden sm:inline">{refreshing ? 'Memuat...' : 'Perbarui'}</span>
            </button>
          </div>
        </div>

        {/* Error tanpa data */}
        {error && items.length === 0 && !loading && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-danger-500/30 bg-danger-50 p-4 text-danger-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1 text-sm">{error}</div>
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="text-sm font-semibold underline disabled:opacity-50"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Kosong */}
        {!loading && !error && items.length === 0 && (
          <div className="mt-6 rounded-2xl bg-gray-50 py-12 text-center">
            <Inbox size={40} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium text-gray-600">Belum ada permohonan terbaru</p>
            <p className="mt-1 text-xs text-gray-400">Permohonan baru akan muncul di sini secara otomatis.</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-6">
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-50" />
              ))}
            </div>
            <div className="mb-4 h-11 animate-pulse rounded-2xl bg-gray-50" />
            <div className="h-11 animate-pulse rounded-2xl bg-primary-50" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex animate-pulse gap-6 border-b border-gray-100 px-5 py-4 last:border-0">
                <div className="h-3.5 w-20 shrink-0 rounded bg-gray-100" />
                <div className="h-3.5 w-28 shrink-0 rounded bg-gray-100" />
                <div className="h-3.5 flex-1 rounded bg-gray-100" />
                <div className="h-3.5 w-24 shrink-0 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {/* Data */}
        {!loading && items.length > 0 && (
          <>
            {error && (
              <div className="mt-6 rounded-2xl border border-warning-200 bg-warning-50 p-3 text-sm text-warning-700">
                {error} Menampilkan data terakhir.
              </div>
            )}

            {/* Kartu ringkasan (juga filter) */}
            <div className={`mt-6 grid gap-3 ${tiles.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {tiles.map((t) => {
                const active = filter === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setFilter(active ? 'semua' : t.key)}
                    aria-pressed={active}
                    className={`rounded-2xl border border-l-4 bg-white p-4 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${t.edge} ${
                      active
                        ? 'border-primary-200 shadow-[0_0_0_2px_rgba(59,130,246,0.25)]'
                        : 'border-gray-100 hover:shadow-md'
                    }`}
                  >
                    <p className="text-sm text-gray-500">{t.label}</p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 tabular-nums">{t.value}</p>
                    <span className="mt-2 inline-block rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                      {t.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hasil filter kosong */}
            {filtered.length === 0 && (
              <div className="mt-5 rounded-2xl bg-gray-50 py-10 text-center">
                <p className="text-sm font-medium text-gray-600">Tidak ada permohonan yang cocok</p>
                <button onClick={resetFilter} className="mt-2 text-sm font-semibold text-primary-700 underline">
                  Tampilkan semua
                </button>
              </div>
            )}

            {/* Tabel (tablet ke atas) */}
            {filtered.length > 0 && (
              <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-gray-100 md:block">
                <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left">
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="whitespace-nowrap rounded-tl-2xl bg-primary-50 px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        No. Tiket
                      </th>
                      <th
                        scope="col"
                        className="whitespace-nowrap bg-primary-50 px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        Pemohon
                      </th>
                      <th
                        scope="col"
                        className="whitespace-nowrap bg-primary-50 px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        OPD / Unit
                      </th>
                      <th
                        scope="col"
                        className="whitespace-nowrap bg-primary-50 px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        Jenis Layanan
                      </th>
                      <th
                        scope="col"
                        className="whitespace-nowrap bg-primary-50 px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        Tanggal
                      </th>
                      <th
                        scope="col"
                        className="whitespace-nowrap rounded-tr-2xl bg-primary-50 px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => (
                      <tr key={item.no_tiket} className="group transition-colors hover:bg-primary-50/40">
                        <td className="whitespace-nowrap border-b border-gray-100 px-4 py-4 align-top group-last:border-b-0">
                          <span className="font-mono text-sm font-medium text-gray-700 group-hover:text-primary-700">
                            {item.no_tiket || '-'}
                          </span>
                        </td>
                        <td className="border-b border-gray-100 px-4 py-4 align-top group-last:border-b-0">
                          <p className="text-sm font-semibold leading-tight text-gray-800">{item.nama || '-'}</p>
                          <p className="mt-1 font-mono text-xs text-gray-400">{item.nip || '-'}</p>
                        </td>
                        <td className="border-b border-gray-100 px-4 py-4 align-top group-last:border-b-0">
                          <p className="line-clamp-2 max-w-[200px] text-sm leading-snug text-gray-600" title={item.unit_kerja}>
                            {item.unit_kerja || '-'}
                          </p>
                        </td>
                        <td className="border-b border-gray-100 px-4 py-4 align-top group-last:border-b-0">
                          <p className="line-clamp-2 max-w-[240px] text-sm leading-snug text-gray-700" title={item.nama_layanan}>
                            {item.nama_layanan || '-'}
                          </p>
                        </td>
                        <td className="whitespace-nowrap border-b border-gray-100 px-4 py-4 align-top text-sm tabular-nums text-gray-500 group-last:border-b-0">
                          {formatDate(item.tanggal)}
                        </td>
                        <td className="w-[260px] border-b border-gray-100 px-4 py-4 align-top group-last:border-b-0">
                          <StatusPill status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Kartu (ponsel) */}
            {filtered.length > 0 && (
              <ul className="mt-5 space-y-3 md:hidden">
                {filtered.map((item) => (
                  <li key={item.no_tiket} className="rounded-2xl border border-gray-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-sm font-medium text-gray-700">{item.no_tiket || '-'}</span>
                      <StatusPill status={item.status} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-800">{item.nama || '-'}</p>
                    <p className="font-mono text-xs text-gray-400">{item.nip || '-'}</p>
                    <p className="mt-3 text-sm text-gray-700">{item.nama_layanan || '-'}</p>
                    <p className="mt-0.5 text-sm text-gray-500">{item.unit_kerja || '-'}</p>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-100 pt-2">
                      <span className="text-xs tabular-nums text-gray-400">{formatDate(item.tanggal)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-5 text-xs text-gray-500">
              Data diperbarui otomatis setiap 1 menit.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
