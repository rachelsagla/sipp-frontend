// src/components/admin/survei/TabPeriode.tsx
"use client";
import { useState } from "react";
import { Plus, Edit, Trash2, Power, CalendarPlus, CalendarSync, Info } from "lucide-react";
import toast from "react-hot-toast";
import { setupTahunPeriode } from "@/lib/api/survey";

export default function TabPeriode({ periodeList, openModal, handleToggle, onDeleteClick, onSetupSuccess }: any) {
  const [showSetup, setShowSetup] = useState(false);
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fungsi untuk nembak API setup-tahun
  const handleSetupTahun = async () => {
    if (!tahun || tahun < 2020 || tahun > 2100) {
      toast.error("Tahun tidak valid (2020–2100)");
      return;
    }
    setIsSubmitting(true);
    const tid = toast.loading(`Menyiapkan 4 triwulan tahun ${tahun}...`);
    try {
      await setupTahunPeriode(tahun);
      toast.success(`4 triwulan tahun ${tahun} berhasil disiapkan`, { id: tid });
      setShowSetup(false);
      onSetupSuccess?.();
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Gagal setup triwulan";
      toast.error(msg, { id: tid, duration: 6000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cek apakah periode masih dalam rentang tanggal (Auto-sync)
  const isInRange = (p: any) => {
    if (!p?.tanggal_mulai || !p?.tanggal_selesai) return false;
    const today = new Date().toISOString().slice(0, 10);
    return today >= p.tanggal_mulai && today <= p.tanggal_selesai;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h2 className="font-bold text-gray-800">Periode Triwulan</h2>
        <div className="flex gap-2">
          {/* Tombol Setup 4 Triwulan (Hijau) */}
          <button 
            onClick={() => setShowSetup(true)} 
            className="bg-success-600 hover:bg-success-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
          >
            <CalendarPlus size={16} /> Setup 4 Triwulan
          </button>
          {/* Tombol Tambah Manual (Biru) */}
          <button 
            onClick={() => openModal("periode")} 
            className="bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
          >
            <Plus size={16} /> Tambah Manual
          </button>
        </div>
      </div>
      
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="p-4 border-b border-gray-200">Periode</th>
            <th className="p-4 border-b border-gray-200">Rentang</th>
            <th className="p-4 border-b border-gray-200">Status</th>
            <th className="p-4 border-b border-gray-200 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {(periodeList || []).map((p: any) => {
            const inRange = isInRange(p);
            return (
              <tr key={p?.id} className="border-b border-gray-100">
                <td className="p-4">
                  <p className="font-bold">{p?.nama || "-"}</p>
                  <p className="text-xs text-gray-500">TW {p?.triwulan ?? "-"} - {p?.tahun ?? "-"}</p>
                </td>
                <td className="p-4 text-gray-600">{p?.tanggal_mulai || "-"} — {p?.tanggal_selesai || "-"}</td>
                <td className="p-4">
                  <div className="flex flex-col gap-1 items-start">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${p?.status === 'aktif' ? 'bg-success-50 text-success-700' : 'bg-gray-100 text-gray-600'}`}>
                      {p?.status || "nonaktif"}
                    </span>
                    {inRange ? (
                      <span className="text-[10px] font-medium text-primary-600 flex items-center gap-1" title="Tanggal hari ini masuk dalam rentang periode ini.">
                        <CalendarSync size={10} /> Dalam rentang
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-warning-600 flex items-center gap-1" title="Tanggal hari ini belum masuk dalam periode ini.">
                        <CalendarSync size={10} /> Di luar rentang
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-4 text-gray-400">
                  <div className="flex gap-3 justify-center items-center">
                    <button 
                      onClick={() => handleToggle("periode", p?.id, p?.status === 'aktif' ? 'nonaktifkan' : 'aktifkan')} 
                      className="hover:text-success-600" 
                      title="Paksa Aktif/Nonaktif Manual"
                    >
                      <Power size={16} />
                    </button>
                    <button onClick={() => openModal("periode", p)} className="hover:text-primary-600" title="Edit Periode">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => onDeleteClick(p?.id, p?.nama)} className="hover:text-danger-600" title="Hapus Periode">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* MODAL SETUP 4 TRIWULAN (Dibuat lebih lebar) */}
      {showSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-success-50 text-success-600 rounded-full flex items-center justify-center">
                <CalendarPlus size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Setup 4 Triwulan</h3>
            </div>
            
            <p className="text-sm text-gray-500 mb-6">
              Sistem akan otomatis membuatkan periode <strong>TW1, TW2, TW3, dan TW4</strong> sekaligus untuk tahun yang Anda pilih. Status awal akan menjadi <em>nonaktif</em>.
            </p>
            
            <label className="block text-sm font-semibold mb-2 text-gray-700">Pilih Tahun</label>
            <input
              type="number"
              value={tahun}
              onChange={(e) => setTahun(Number(e.target.value))}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-success-600 focus:border-success-600 outline-none mb-4 text-base font-semibold"
              placeholder="Contoh: 2027"
            />

            <div className="bg-warning-50 border border-warning-200 p-3 rounded-lg flex gap-2 mb-6">
              <Info size={16} className="text-warning-600 shrink-0 mt-0.5" />
              <p className="text-xs text-warning-700 leading-relaxed">
                Jika tahun tersebut sudah memiliki periode, sistem hanya akan menimpa periode yang <strong>belum memiliki responden</strong>.
              </p>
            </div>

            <div className="flex gap-3 w-full">
              <button
                onClick={() => setShowSetup(false)}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleSetupTahun}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-success-600 text-white rounded-lg text-sm font-semibold hover:bg-success-700 disabled:opacity-50"
              >
                {isSubmitting ? "Memproses..." : "Buat 4 Triwulan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}