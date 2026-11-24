// src\components\beranda\PapanMonitor.tsx
import mockTracking from '@/lib/mock/tracking.json';

interface TrackingItem {
  no_registrasi: string;
  opd: string;
  jenis_layanan: string;
  tanggal: string;
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  'SK Siap Diunduh': 'bg-green-100 text-green-700',
  'Sedang Diproses': 'bg-blue-100 text-blue-700',
  'Verifikasi Berkas': 'bg-amber-100 text-amber-700',
  'Perbaikan Dokumen': 'bg-red-100 text-red-700',
};

export default function PapanMonitor() {
  const data = mockTracking as TrackingItem[];

  const formatTanggal = (tanggal: string) => {
    // Format: 2026-01-02 → 2026-01-02 (biarkan) atau format lain
    return tanggal;
  };

  return (
    <section className="container mx-auto px-4 py-8">
      {/* Judul */}
      <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-4">
        Papan Monitor Permohonan Terkini
      </h2>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-900">
                  No. Registrasi
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-900">
                  OPD
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-900">
                  Jenis Layanan
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-900">
                  Tanggal
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-900">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {item.no_registrasi}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {item.opd}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {item.jenis_layanan}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {formatTanggal(item.tanggal)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        STATUS_STYLES[item.status] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Tabel */}
      <p className="text-xs text-gray-500 mt-3">
        Menampilkan {data.length} dari {data.length} data berkas.
      </p>
    </section>
  );
}