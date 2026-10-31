"use client";
import { Plus, Edit, Trash2, Power, Copy } from "lucide-react";

export default function TabPertanyaan({ pertanyaanList, periodeList, selectedPeriode, setSelectedPeriode, openModal, setShowClone, handleToggle, onDeleteClick }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2"><span className="text-sm font-medium text-gray-600">Periode:</span><select className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold" value={selectedPeriode} onChange={(e) => setSelectedPeriode(e.target.value)}>{periodeList.map((p: any) => <option key={p.id} value={p.id}>{p.nama}</option>)}</select></div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={() => openModal("pertanyaan", { periode_id: selectedPeriode })} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"><Plus size={16} /> Tambah</button>
          <button onClick={() => { setShowClone(true); }} className="border border-gray-300 bg-white text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-gray-50"><Copy size={16} /> Salin</button>
        </div>
      </div>
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-gray-50 text-gray-600"><tr><th className="p-4 border-b border-gray-200">No</th><th className="p-4 border-b border-gray-200">Pertanyaan</th><th className="p-4 border-b border-gray-200">Dipakai</th><th className="p-4 border-b border-gray-200">Status</th><th className="p-4 border-b border-gray-200">Aksi</th></tr></thead>
        <tbody>
          {pertanyaanList.map((q: any, i: number) => (
            <tr key={q.id} className="border-b border-gray-100">
              <td className="p-4 text-gray-500">{i + 1}</td><td className="p-4 font-medium">{q.teks_pertanyaan}</td>
              <td className="p-4 space-x-1">{q.dipakai_untuk?.map((d: string) => <span key={d} className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded font-bold">{d}</span>)}</td>
              <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold ${q.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{q.status ? 'Aktif' : 'Nonaktif'}</span></td>
              <td className="p-4 flex gap-3 text-gray-400">
                <button onClick={() => handleToggle("pertanyaan", q.id, "toggle-status")} className="hover:text-green-500"><Power size={16} /></button>
                <button onClick={() => openModal("pertanyaan", q)} className="hover:text-blue-500"><Edit size={16} /></button>
                {/* 👇 UBAH 'p' JADI 'q' DI SINI 👇 */}
                <button onClick={() => onDeleteClick(q.id, q.teks_pertanyaan)} className="hover:text-red-500"><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}