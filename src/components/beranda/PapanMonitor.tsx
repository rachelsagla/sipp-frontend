// src/components/beranda/PapanMonitor.tsx
'use client';

import { useState, useEffect, useCallback, useMemo, useRef, type ReactNode } from 'react';
import { RefreshCw, AlertCircle, Inbox, Search, X } from 'lucide-react';
import api from '@/lib/axios';

const POLL_INTERVAL_MS = 60_000; // 1 menit

interface RincianStatus {
  menunggu_fo: number;
  diproses: number;
  btl: number;
  selesai: number;
}

interface JenisData {
  jumlah: number;
  status: string;
  rincian_status: RincianStatus;
}

interface OpdRow {
  kode_ukerja: string;
  nama_opd: string;
  kenaikan_pangkat: JenisData;
  pensiun: JenisData;
}

const EMPTY_RINCIAN: RincianStatus = { menunggu_fo: 0, diproses: 0, btl: 0, selesai: 0 };

// Pengaman bila salah satu jenis tidak dikirim API
const rincianOf = (j?: JenisData): RincianStatus => ({ ...EMPTY_RINCIAN, ...(j?.rincian_status || {}) });
const jumlahOf = (j?: JenisData) => Number(j?.jumlah) || 0;

// Jumlah berkas pada satu jenis untuk kelompok status tertentu
const countByTone = (r: RincianStatus, tone: StatusTone) => {
  if (tone === 'proses') return r.menunggu_fo + r.diproses;
  if (tone === 'selesai') return r.selesai;
  if (tone === 'perbaikan') return r.btl;
  return 0;
};

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* Warna mengikuti kelompok status pada rincian_status dari API.       */
/* ------------------------------------------------------------------ */
type StatusTone = 'proses' | 'selesai' | 'perbaikan' | 'lainnya';

const TONES: Record<StatusTone, { pill: string; dot: string }> = {
  proses: { pill: 'bg-warning-50 text-warning-700 border-warning-500/30', dot: 'bg-warning-500' },
  selesai: { pill: 'bg-success-50 text-success-700 border-success-500/30', dot: 'bg-success-600' },
  perbaikan: { pill: 'bg-danger-50 text-danger-700 border-danger-500/30', dot: 'bg-danger-500' },
  lainnya: { pill: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400' },
};

/* ------------------------------------------------------------------ */
/* Animasi angka & bar                                                 */
/* ------------------------------------------------------------------ */
function AnimatedNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      fromRef.current = value;
      setShown(value);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    const DURATION = 800;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(from + (value - from) * eased);
      fromRef.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{shown}</>;
}

const SEGMENTS: { key: keyof RincianStatus; label: string; short: string; dot: string; pill: string }[] = [
  { key: 'selesai', label: 'Selesai', short: 'Selesai', dot: TONES.selesai.dot, pill: TONES.selesai.pill },
  { key: 'diproses', label: 'Diproses', short: 'Diproses', dot: TONES.proses.dot, pill: TONES.proses.pill },
  { key: 'menunggu_fo', label: 'Menunggu FO', short: 'Menunggu FO', dot: TONES.lainnya.dot, pill: TONES.lainnya.pill },
  { key: 'btl', label: 'BTL (perlu perbaikan)', short: 'BTL', dot: TONES.perbaikan.dot, pill: TONES.perbaikan.pill },
];

function StackedBar({ data }: { data: JenisData }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(id);
  }, []);

  const rincian = rincianOf(data);
  const total = jumlahOf(data);

  return (
    <div className="flex h-2.5 w-full gap-[3px]" role="img" aria-label={data?.status || ''}>
      {SEGMENTS.map((s) => {
        const v = rincian[s.key] || 0;
        if (v <= 0) return null;
        return (
          <div
            key={s.key}
            className={`h-full min-w-[6px] rounded-full transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none ${s.dot}`}
            style={{ flexGrow: total > 0 && ready ? v : 0, flexBasis: 0 }}
            title={`${s.label}: ${v}`}
          />
        );
      })}
    </div>
  );
}

function JenisCell({ data }: { data?: JenisData }) {
  const jumlah = jumlahOf(data);
  if (!data || jumlah === 0) return <span className="text-sm text-gray-300">-</span>;
  const rincian = rincianOf(data);
  return (
    <div className="min-w-[200px]">
      <div className="flex items-baseline gap-1.5">
        <span className="text-lg font-extrabold tabular-nums tracking-tight text-gray-900">
          <AnimatedNumber value={jumlah} />
        </span>
        <span className="text-xs text-gray-400">berkas</span>
      </div>
      <div className="mt-2">
        <StackedBar data={data} />
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {SEGMENTS.map((s) => {
          const v = rincian[s.key] || 0;
          if (v <= 0) return null;
          return (
            <span
              key={s.key}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 ${s.pill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
              {s.short}
              <span className="font-bold tabular-nums">{v}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gulir otomatis berputar tanpa putus (seperti papan skor)            */
/* Isi daftar diduplikasi, lalu digeser pelan ke atas dengan           */
/* kecepatan tetap. Setelah baris terakhir, baris pertama langsung     */
/* menyambung di bawahnya. Berhenti saat kursor/jari di atas daftar,   */
/* dan mati bila pengguna memilih "kurangi gerakan".                   */
/* ------------------------------------------------------------------ */
const LOOP_SPEED = 32; // piksel per detik

function AutoLoop({
  maxH,
  resetKey,
  children,
}: {
  maxH: number;
  resetKey: number;
  children: (opt: { copy: boolean; loop: boolean }) => ReactNode;
}) {
  const setRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [setH, setSetH] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const el = setRef.current;
    if (!el) return;
    const measure = () => setSetH(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resetKey]);

  const loop = !reduced && setH > maxH;

  useEffect(() => {
    const track = trackRef.current;
    const view = viewRef.current;
    if (!loop || !track || !view || typeof track.animate !== 'function') return;

    const anim = track.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-50%)' }],
      { duration: (setH / LOOP_SPEED) * 1000, iterations: Infinity, easing: 'linear' }
    );
    // lanjutkan dari posisi terakhir bila daftar dimuat ulang
    anim.currentTime = progressRef.current * (setH / LOOP_SPEED) * 1000;

    const pause = () => anim.pause();
    const play = () => anim.play();
    view.addEventListener('mouseenter', pause);
    view.addEventListener('mouseleave', play);
    view.addEventListener('touchstart', pause, { passive: true });
    view.addEventListener('touchend', play);

    return () => {
      const dur = (setH / LOOP_SPEED) * 1000;
      const t = Number(anim.currentTime ?? 0);
      progressRef.current = dur > 0 ? (t % dur) / dur : 0;
      anim.cancel();
      view.removeEventListener('mouseenter', pause);
      view.removeEventListener('mouseleave', play);
      view.removeEventListener('touchstart', pause);
      view.removeEventListener('touchend', play);
    };
  }, [loop, setH]);

  return (
    <div
      ref={viewRef}
      className={`relative ${loop ? 'overflow-hidden' : 'scrollbar-hide overflow-y-auto'}`}
      style={loop ? { height: maxH } : { maxHeight: maxH }}
    >
      <div ref={trackRef} className="will-change-transform">
        <div ref={setRef}>{children({ copy: false, loop })}</div>
        {loop && <div aria-hidden="true">{children({ copy: true, loop })}</div>}
      </div>
      {loop && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-linear-to-b from-white to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-t from-white to-transparent" />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen utama                                                      */
/* ------------------------------------------------------------------ */
export default function PapanMonitor() {
  const [rows, setRows] = useState<OpdRow[]>([]);
  const [periodeTahun, setPeriodeTahun] = useState<number | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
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
      const { data } = await api.get('/public/tracking-pilkb/gabungan', {
        headers: { Accept: 'application/json' },
      });
      if (!mountedRef.current) return;

      if (data?.success) {
        setRows(data.data || []);
        setPeriodeTahun(data.periode_tahun ?? null);
        setWarnings(data.warnings || []);
        setError('');
      } else {
        setError(data?.message || 'Gagal memuat data tracking.');
      }
    } catch (e: any) {
      if (!mountedRef.current) return;
      const status = e?.response?.status;
      if (status === 422) setError(e?.response?.data?.message || 'Parameter tidak valid.');
      else if (status === 429) setError('Terlalu banyak permintaan. Coba lagi dalam 60 detik.');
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
    let total = 0;
    rows.forEach((r) => {
      [r.kenaikan_pangkat, r.pensiun].forEach((j) => {
        const rin = rincianOf(j);
        c.proses += countByTone(rin, 'proses');
        c.selesai += countByTone(rin, 'selesai');
        c.perbaikan += countByTone(rin, 'perbaikan');
        total += jumlahOf(j);
      });
    });
    return { ...c, total };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== 'semua') {
        const ada = [r.kenaikan_pangkat, r.pensiun].some((j) => countByTone(rincianOf(j), filter) > 0);
        if (!ada) return false;
      }
      if (!q) return true;
      return (r.nama_opd || '').toLowerCase().includes(q);
    });
  }, [rows, filter, query]);

  const resetFilter = () => {
    setFilter('semua');
    setQuery('');
  };

  const pct = (n: number) => `${Math.round((n / (counts.total || 1)) * 100)}% dari total`;
  const tiles: { key: StatusTone | 'semua'; label: string; value: number; badge: string; edge: string }[] = [
    { key: 'semua', label: 'Total permohonan', value: counts.total, badge: `dari ${rows.length} OPD`, edge: 'border-l-primary-700' },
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
      {!loading && rows.length > 0 && (
        <div className="group relative mx-auto mb-6 w-full sm:max-w-lg">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-primary-700"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari OPD atau unit kerja"
            aria-label="Cari OPD"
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
              Rekap status berkas kepegawaian per OPD dari PILKB{periodeTahun ? ` tahun ${periodeTahun}` : ''}.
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
        {error && rows.length === 0 && !loading && (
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
        {!loading && !error && rows.length === 0 && (
          <div className="mt-6 rounded-2xl bg-gray-50 py-12 text-center">
            <Inbox size={40} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium text-gray-600">Belum ada data{periodeTahun ? ` tahun ${periodeTahun}` : ''}</p>
            <p className="mt-1 text-xs text-gray-400">Data baru akan muncul di sini secara otomatis.</p>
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
        {!loading && rows.length > 0 && (
          <>
            {error && (
              <div className="mt-6 rounded-2xl border border-warning-200 bg-warning-50 p-3 text-sm text-warning-700">
                {error} Menampilkan data terakhir.
              </div>
            )}

            {warnings.length > 0 && (
              <div className="mt-6 rounded-2xl border border-warning-200 bg-warning-50 p-3 text-sm text-warning-700">
                Sebagian data dari PILKB belum dapat dimuat, sehingga angka yang tampil bisa belum lengkap.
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
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 tabular-nums">
                      <AnimatedNumber value={t.value} />
                    </p>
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
                <p className="text-sm font-medium text-gray-600">Tidak ada OPD yang cocok</p>
                <button onClick={resetFilter} className="mt-2 text-sm font-semibold text-primary-700 underline">
                  Tampilkan semua
                </button>
              </div>
            )}

            {/* Keterangan warna bar */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
              {SEGMENTS.map((sg) => (
                <span key={sg.key} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${sg.dot}`} />
                  {sg.label}
                </span>
              ))}
            </div>

            {/* Tabel (tablet ke atas) */}
            {filtered.length > 0 && (
              <div className="mt-3 hidden overflow-x-auto rounded-2xl border border-gray-100 md:block">
                <div className="min-w-[720px]">
                  <table className="w-full table-fixed border-separate border-spacing-0 bg-primary-50 text-left">
                    <colgroup>
                      <col style={{ width: '38%' }} />
                      <col style={{ width: '31%' }} />
                      <col style={{ width: '31%' }} />
                    </colgroup>
                    <thead>
                      <tr>
                        <th scope="col" className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700">
                          OPD / Unit
                        </th>
                        <th scope="col" className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700">
                          Kenaikan Pangkat
                        </th>
                        <th scope="col" className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-primary-700">
                          Pensiun
                        </th>
                      </tr>
                    </thead>
                  </table>
                  <AutoLoop maxH={520} resetKey={filtered.length}>
                    {({ copy, loop }) => (
                      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
                        <colgroup>
                          <col style={{ width: '38%' }} />
                          <col style={{ width: '31%' }} />
                          <col style={{ width: '31%' }} />
                        </colgroup>
                        <tbody>
                          {filtered.map((item, idx) => (
                            <tr key={`${copy ? 'salinan-' : ''}${item.kode_ukerja || `opd-${idx}`}`} className="group transition-colors hover:bg-primary-50/40">
                              <td className={`border-b border-gray-100 px-4 py-4 align-top ${loop ? '' : 'group-last:border-b-0'}`}>
                                <p className="max-w-[280px] text-sm font-semibold leading-snug text-gray-800">{item.nama_opd || '-'}</p>
                              </td>
                              <td className={`border-b border-gray-100 px-4 py-4 align-top ${loop ? '' : 'group-last:border-b-0'}`}>
                                <JenisCell data={item.kenaikan_pangkat} />
                              </td>
                              <td className={`border-b border-gray-100 px-4 py-4 align-top ${loop ? '' : 'group-last:border-b-0'}`}>
                                <JenisCell data={item.pensiun} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </AutoLoop>
                </div>
              </div>
            )}

            {/* Kartu (ponsel) */}
            {filtered.length > 0 && (
              <div className="mt-5 md:hidden">
                <AutoLoop maxH={520} resetKey={filtered.length}>
                  {({ copy }) => (
                    <ul className="space-y-3 pb-3">
                      {filtered.map((item, idx) => (
                        <li key={`${copy ? 'salinan-' : ''}${item.kode_ukerja || `opd-${idx}`}`} className="rounded-2xl border border-gray-100 p-4">
                          <p className="text-sm font-semibold text-gray-800">{item.nama_opd || '-'}</p>
                          <div className="mt-3 border-t border-gray-100 pt-3">
                            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary-700">Kenaikan Pangkat</p>
                            <JenisCell data={item.kenaikan_pangkat} />
                          </div>
                          <div className="mt-3 border-t border-gray-100 pt-3">
                            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary-700">Pensiun</p>
                            <JenisCell data={item.pensiun} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </AutoLoop>
              </div>
            )}

            <p className="mt-5 text-xs text-gray-500">
              Data diperbarui otomatis setiap 1 menit. Daftar bergulir otomatis; arahkan kursor untuk menjeda.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
  