"use client";
import { Plus, Edit, Trash2, Power } from "lucide-react";

export default function TabPeriode({ periodeList, openModal, handleToggle, onDeleteClick  }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h2 className="font-bold text-gray-800">Periode Triwulan</h2>
        <button onClick={() => openModal("periode")} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"><Plus size={16} /> Tambah</button>
      </div>
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-gray-50 text-gray-600"><tr><th className="p-4 border-b border-gray-200">Periode</th><th className="p-4 border-b border-gray-200">Rentang</th><th className="p-4 border-b border-gray-200">Status</th><th className="p-4 border-b border-gray-200">Aksi</th></tr></thead>
        <tbody>
          {periodeList.map((p: any) => (
            <tr key={p.id} className="border-b border-gray-100">
              <td className="p-4"><p className="font-bold">{p.nama}</p><p className="text-xs text-gray-500">TW {p.triwulan} - {p.tahun}</p></td>
              <td className="p-4 text-gray-600">{p.tanggal_mulai} — {p.tanggal_selesai}</td>
              <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold ${p.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{p.status}</span></td>
              <td className="p-4 flex gap-3 text-gray-400">
                <button onClick={() => handleToggle("periode", p.id, p.status === 'aktif' ? 'nonaktifkan' : 'aktifkan')} className="hover:text-green-500"><Power size={16} /></button>
                <button onClick={() => openModal("periode", p)} className="hover:text-blue-500"><Edit size={16} /></button>
                <button onClick={() => onDeleteClick(p.id, p.nama)} className="hover:text-red-500"><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}