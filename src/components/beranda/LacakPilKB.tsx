// src/components/beranda/LacakPilKB.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Inbox, AlertCircle } from 'lucide-react';
import api from '@/lib/axios';

interface TrackingItem {
  no_tiket: string;
  nip: string;
  nama: string;
  nama_layanan: string;
  unit_kerja: string;
  tanggal: string;
  status: string;
}

export default function LacakPilKB() {
  const [items, setItems] = useState<TrackingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef = useRef(true);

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
        setTotal(data.total || 0);
        setError('');
        setLastUpdated(new Date());
      } else {
        setError(data?.message || 'Gagal memuat data tracking.');
      }
    } catch (e: any) {
      if (!mountedRef.current) return;
      const status = e?.response?.status;
      if (status === 429) setError('Terlalu banyak permintaan. Coba lagi dalam 60 detik.');
      else if (status === 502 || status === 503) setError('Layanan tracking sedang tidak tersedia. Coba lagi nanti.');
      else if (!e?.response) setError('Periksa koneksi internet Anda.');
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

    // Polling 30 detik, sejalan dengan cache backend
    timerRef.current = setInterval(() => {
      if (!document.hidden) fetchData(true);
    }, 30000);

    const onVis = () => { if (!document.hidden) fetchData(true); };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [fetchData]);

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric',
      }).format(new Date(dateString));
    } catch { return dateString; }
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).format(date);
  };

  const getStatusInfo = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s.includes('selesai') || s.includes('terbit') || s.includes('setuju'))
      return { dot: 'bg-green-500', text: 'text-green-700' };
    if (s.includes('tolak') || s.includes('perbaikan') || s.includes('gagal'))
      return { dot: 'bg-red-500', text: 'text-red-700' };
    if (s.includes('proses') || s.includes('verifikasi') || s.includes('menunggu'))
      return { dot: 'bg-amber-500', text: 'text-amber-700' };
    return { dot: 'bg-blue-500', text: 'text-blue-700' };
  };

  if (loading) {
    return (
      <section className="container mx-auto px-4 py-10">
        <div className="mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">Lacak Berkas PILKB</h2>
          <p className="text-sm text-gray-500 mt-1">Memuat usulan terbaru...</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">Lacak Berkas PILKB</h2>
            {/* Indikator live */}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              Diperbarui otomatis
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {items.length > 0
              ? `Menampilkan ${total} usulan terbaru dari sistem tracking PILKB.`
              : 'Usulan terbaru dari sistem tracking PILKB.'}
            {lastUpdated && (
              <span className="ml-2 text-xs text-gray-400">
                · Terakhir diperbarui pukul {formatTime(lastUpdated)}
              </span>
            )}
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors self-start sm:self-auto"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Memuat...' : 'Refresh'}
          </button>
        )}
      </div>

      {error && items.length === 0 && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 flex items-start gap-3 mb-5">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div className="flex-1 text-sm">{error}</div>
          <button onClick={() => fetchData(true)} disabled={refreshing} className="text-sm font-semibold underline hover:no-underline disabled:opacity-50">
            {refreshing ? 'Memuat...' : 'Coba lagi'}
          </button>
        </div>
      )}

      {!error && items.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Inbox size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-600 text-sm font-medium">Belum ada usulan terbaru</p>
          <p className="text-xs text-gray-400 mt-1">Usulan yang masuk akan muncul di sini secara otomatis.</p>
        </div>
      )}

      {items.length > 0 && (
        <>
          {error && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-3 text-sm mb-4">
              {error} — menampilkan data terakhir.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((item) => {
              const info = getStatusInfo(item.status);
              return (
                <div
                  key={item.no_tiket}
                  className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-300 transition-colors"
                >
                  <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 mb-1">
                    {item.nama_layanan || '-'}
                  </h3>
                  <p className="text-xs text-gray-600 line-clamp-1 mb-3">
                    {item.nama || '-'} · {item.unit_kerja || '-'}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-400 shrink-0">{formatDate(item.tanggal)}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${info.text} min-w-0`}
                      title={item.status}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${info.dot} shrink-0`} />
                      <span className="truncate">{item.status || '-'}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}