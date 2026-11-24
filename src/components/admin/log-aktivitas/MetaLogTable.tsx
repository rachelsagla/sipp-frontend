// src/components/admin/log-aktivitas/MetaLogTable.tsx
'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMetaLog } from '@/lib/api/log-aktivitas';

export default function MetaLogTable() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMetaLog()
      .then((res) => setData(res.data || []))
      .catch(() => toast.error('Gagal memuat meta-log'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
            <th className="p-4 font-semibold">Waktu Hapus</th>
            <th className="p-4 font-semibold">ID Log</th>
            <th className="p-4 font-semibold">Dihapus Oleh</th>
            <th className="p-4 font-semibold">Alasan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {isLoading ? (
            <tr><td colSpan={4} className="p-8 text-center text-gray-500">Memuat...</td></tr>
          ) : data.length === 0 ? (
            <tr><td colSpan={4} className="p-8 text-center text-gray-500">Tidak ada data.</td></tr>
          ) : (
            data.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="p-4 text-gray-500">
                  {new Date(item.deleted_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                </td>
                <td className="p-4 font-mono text-xs text-gray-500">{item.log_id}</td>
                <td className="p-4 font-semibold text-gray-900">{item.deleted_by_name}</td>
                <td className="p-4 text-gray-700 italic">"{item.reason}"</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}