// src/components/admin/survei/TabLayanan.tsx
"use client";
import { Plus, Edit, Trash2, Power } from "lucide-react";

export default function TabLayanan({ layananList, openModal, handleToggle, onDeleteClick }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h2 className="font-bold text-gray-800">Jenis Layanan Survei</h2>
        <button onClick={() => openModal("jenis-layanan")} className="bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-primary-800 transition-colors"><Plus size={16} /> Tambah</button>
      </div>
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-gray-50 text-gray-600"><tr><th className="p-4 border-b border-gray-200">No</th><th className="p-4 border-b border-gray-200">Nama Jenis</th><th className="p-4 border-b border-gray-200">Status</th><th className="p-4 border-b border-gray-200">Aksi</th></tr></thead>
        <tbody>
          {layananList.map((l: any, i: number) => (
            <tr key={l.id} className="border-b border-gray-100">
              <td className="p-4 text-gray-500">{i + 1}</td><td className="p-4 font-bold text-gray-800">{l.nama_jenis}</td>
              <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold ${l.status ? 'bg-success-50 text-success-700' : 'bg-danger-50 text-danger-700'}`}>{l.status ? 'Aktif' : 'Nonaktif'}</span></td>
              <td className="p-4 flex gap-3 text-gray-400">
                <button onClick={() => handleToggle("jenis-layanan", l.id, "toggle-status")} className="hover:text-success-600"><Power size={16} /></button>
                <button onClick={() => openModal("jenis-layanan", l)} className="hover:text-primary-600"><Edit size={16} /></button>
                {/* 👇 UBAH 'p' JADI 'l' DI SINI 👇 */}
                <button onClick={() => onDeleteClick(l.id, l.nama_jenis)} className="hover:text-danger-600"><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}