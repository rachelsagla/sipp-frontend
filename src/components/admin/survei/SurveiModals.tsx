// src/components/admin/survei/SurveiModals.tsx
"use client";
import { useState, useEffect } from "react";
import { X, Check, Copy, AlertTriangle, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/axios";

export function FormModal({ modal, setModal, formData, setFormData, onSave, layananList = [], formErrors = {}, setFormErrors }: any) {
  // Jenis layanan baru: kosongkan urutan bawaan supaya tulisan "opsional" terlihat
  useEffect(() => {
    if (modal.type === "jenis-layanan" && !modal.data?.id) {
      setFormData((prev: any) => ({ ...prev, urutan: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal.type, modal.data]);

  if (!modal.type) return null;

  const handleSubmit = (e: React.FormEvent) => {
    // Jenis layanan baru tanpa urutan -> otomatis di urutan paling akhir
    if (modal.type === "jenis-layanan" && !modal.data?.id && !formData.urutan) {
      const max = Math.max(0, layananList.length, ...layananList.map((l: any) => Number(l.urutan) || 0));
      formData.urutan = max + 1;
    }
    onSave(e);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-8">
        <div className="flex justify-between items-center mb-6 border-b pb-4"><h3 className="font-bold text-lg">{modal.data?.id ? "Edit" : "Tambah"} {modal.type}</h3><button onClick={() => setModal({ type: null, data: null })} className="text-gray-400 hover:text-danger-500"><X size={24} /></button></div>
        <form onSubmit={handleSubmit} className="space-y-5 text-sm">
          {modal.type === "periode" && (
            <>
              <div><label className="block mb-2 font-medium">Nama Periode</label><input type="text" required className="w-full border border-gray-300 rounded-lg p-3" value={formData.nama || ''} onChange={e => setFormData({...formData, nama: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-5"><div><label className="block mb-2 font-medium">Tahun</label><input type="number" required className="w-full border border-gray-300 rounded-lg p-3" value={formData.tahun || ''} onChange={e => setFormData({...formData, tahun: e.target.value})} /></div><div><label className="block mb-2 font-medium">Triwulan</label><input type="number" required className="w-full border border-gray-300 rounded-lg p-3" value={formData.triwulan || ''} onChange={e => setFormData({...formData, triwulan: e.target.value})} /></div></div>
              <div className="grid grid-cols-2 gap-5"><div><label className="block mb-2 font-medium">Mulai</label><input type="date" required className="w-full border border-gray-300 rounded-lg p-3" value={formData.tanggal_mulai || ''} onChange={e => setFormData({...formData, tanggal_mulai: e.target.value})} /></div><div><label className="block mb-2 font-medium">Selesai</label><input type="date" required className="w-full border border-gray-300 rounded-lg p-3" value={formData.tanggal_selesai || ''} onChange={e => setFormData({...formData, tanggal_selesai: e.target.value})} /></div></div>
              <div><label className="block mb-2 font-medium">Status Periode</label><select className="w-full border border-gray-300 rounded-lg p-3" value={formData.status || 'nonaktif'} onChange={e => setFormData({...formData, status: e.target.value})}><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select></div>
            </>
          )}
          {modal.type === "pertanyaan" && (
            <>
              <div><label className="block mb-2 font-medium">Teks Pertanyaan</label><textarea required rows={3} className="w-full border border-gray-300 rounded-lg p-3" value={formData.teks_pertanyaan || ''} onChange={e => setFormData({...formData, teks_pertanyaan: e.target.value})} /></div>
              <div><label className="block mb-2 font-medium">Urutan</label><input type="number" required className={`w-full border rounded-lg p-3 ${formErrors.urutan ? 'border-danger-500 ring-1 ring-danger-500 focus:outline-none' : 'border-gray-300'}`} value={formData.urutan || ''} onChange={e => { setFormData({...formData, urutan: e.target.value}); if (formErrors.urutan) setFormErrors?.({}); }} />{formErrors.urutan && <p className="mt-1.5 text-xs text-danger-600">{formErrors.urutan}</p>}</div>
              <div><label className="block mb-2 font-medium">Dipakai Untuk</label><div className="flex gap-6">{["IKM", "IPKP", "IPAK"].map(opt => (<label key={opt} className="flex items-center gap-2 text-base"><input type="checkbox" className="w-4 h-4" checked={formData.dipakai_untuk?.includes(opt) || false} onChange={e => {let arr = formData.dipakai_untuk || []; if (e.target.checked) arr.push(opt); else arr = arr.filter((x:string) => x !== opt); setFormData({...formData, dipakai_untuk: arr});}} /> {opt}</label>))}</div></div>
              <div className="flex items-center gap-2 mt-4"><input type="checkbox" id="statusQ" className="w-4 h-4" checked={formData.status === true || formData.status === 1} onChange={e => setFormData({...formData, status: e.target.checked})} /><label htmlFor="statusQ" className="font-medium">Status Aktif</label></div>
            </>
          )}
          {modal.type === "jenis-layanan" && (
            <>
              <div><label className="block mb-2 font-medium">Nama Jenis Layanan</label><input type="text" required className="w-full border border-gray-300 rounded-lg p-3" value={formData.nama_jenis || ''} onChange={e => setFormData({...formData, nama_jenis: e.target.value})} /></div>
              <div><label className="block mb-2 font-medium">Urutan</label><input type="number" min={1} placeholder="Opsional, kosongkan untuk otomatis di urutan terakhir" className={`w-full border rounded-lg p-3 ${formErrors.urutan ? 'border-danger-500 ring-1 ring-danger-500 focus:outline-none' : 'border-gray-300'}`} value={formData.urutan || ''} onChange={e => { setFormData({...formData, urutan: e.target.value}); if (formErrors.urutan) setFormErrors?.({}); }} />{formErrors.urutan && <p className="mt-1.5 text-xs text-danger-600">{formErrors.urutan}</p>}</div>
              <div className="flex items-center gap-2 mt-4"><input type="checkbox" id="statusJL" className="w-4 h-4" checked={formData.status === true || formData.status === 1} onChange={e => setFormData({...formData, status: e.target.checked})} /><label htmlFor="statusJL" className="font-medium">Status Aktif</label></div>
            </>
          )}
          <div className="pt-6 border-t flex justify-end gap-3 mt-8"><button type="button" onClick={() => setModal({ type: null, data: null })} className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50">Batal</button><button type="submit" className="px-6 py-3 bg-primary-700 text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-primary-800"><Check size={18}/> Simpan</button></div>
        </form>
      </div>
    </div>
  );
}

export function DetailRespondenModal({ detailRes, setDetailRes }: any) {
  if (!detailRes) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        
        <div className="flex justify-between items-center p-6 border-b bg-gray-50/50 shrink-0">
          <h3 className="font-bold text-base text-gray-900">Detail Jawaban Responden</h3>
          <button onClick={() => setDetailRes(null)} className="text-gray-400 hover:text-danger-500 p-1 rounded-full hover:bg-danger-50 transition">
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 bg-gray-50 p-4 rounded-xl text-sm border border-gray-100">
            <div>
              <span className="text-gray-500 block text-xs mb-1">Nama</span>
              <b className="text-gray-900">{detailRes.nama_pengisi}</b>
            </div>
             <div>
              <span className="text-gray-500 block text-xs mb-1">No. HP</span>
              <b className="text-gray-900">{detailRes.no_hp || '-'}</b>
            </div>
            <div>
              <span className="text-gray-500 block text-xs mb-1">Jenis Kelamin</span>
              <b className="text-gray-900">
                {detailRes.jenis_kelamin === 'L' ? 'Laki-laki' : detailRes.jenis_kelamin === 'P' ? 'Perempuan' : detailRes.jenis_kelamin}
              </b>
            </div>
            <div>
              <span className="text-gray-500 block text-xs mb-1">Umur</span>
              <b className="text-gray-900">{detailRes.umur} Tahun</b>
            </div>
            <div>
              <span className="text-gray-500 block text-xs mb-1">Pendidikan</span>
              <b className="text-gray-900">{detailRes.pendidikan_terakhir}</b>
            </div>

            {/* 4 FIELD BARU DISESUAIKAN DENGAN API DOCS */}
            <div>
              <span className="text-gray-500 block text-xs mb-1">Tanggal Menerima Layanan</span>
              <b className="text-gray-900">{detailRes.tanggal_menerima_layanan || '-'}</b>
            </div>
            <div>
              <span className="text-gray-500 block text-xs mb-1">Pekerjaan</span>
              <b className="text-gray-900">{detailRes.pekerjaan || '-'}</b>
            </div>
            <div>
              <span className="text-gray-500 block text-xs mb-1">Disabilitas</span>
              <b className="text-gray-900">
                {detailRes.is_disabilitas ? `Ya - ${detailRes.jenis_disabilitas}` : 'Tidak'}
              </b>
            </div>

          </div>
          <div className="space-y-3">
            {detailRes.jawaban?.map((j: any, idx: number) => (
              <div key={idx} className="flex justify-between border-b border-gray-100 pb-3 text-sm items-start gap-6 last:border-0">
                <span className="text-gray-700 leading-relaxed text-base">
                  <span className="font-bold text-gray-400 mr-1">{j.urutan}.</span> {j.teks_pertanyaan}
                </span>
                <span className="font-bold text-primary-700 bg-primary-50 px-4 py-1.5 rounded-lg shrink-0 text-base">
                  {j.nilai}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}


export function DeleteRespondenModal({ deleteTarget, setDeleteTarget, onConfirm }: any) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  if (!deleteTarget) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    await onConfirm();
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-warning-50 text-warning-600 rounded-full flex items-center justify-center shrink-0">
              <Trash2 size={24} />
            </div>
            <h3 className="font-bold text-base text-gray-900">Hapus Responden?</h3>
          </div>
          <button onClick={() => setDeleteTarget(null)} className="text-gray-400 hover:text-danger-500" disabled={isSubmitting}><X size={20} /></button>
        </div>
        
        <div className="flex items-start gap-3 bg-warning-50 text-warning-700 p-4 rounded-lg mb-6">
          <p className="text-sm leading-relaxed">Data survei dari <b>"{deleteTarget.nama}"</b> akan dihapus dari daftar aktif. Tindakan ini tidak dapat dikembalikan dari UI.</p>
        </div>
        
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} disabled={isSubmitting} className="px-5 py-2.5 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">Batal</button>
          <button onClick={handleConfirm} disabled={isSubmitting} className="px-5 py-2.5 bg-warning-600 text-white rounded-lg font-semibold hover:bg-warning-700 disabled:opacity-50">
            {isSubmitting ? "Memproses..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DeleteEntityModal({ target, setTarget, onConfirm, isDeleting }: any) {
  if (!target) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-base text-danger-600">Hapus {target.type}?</h3>
          <button onClick={() => setTarget(null)} className="text-gray-400 hover:text-danger-500" disabled={isDeleting}><X size={20} /></button>
        </div>
        <div className="flex items-start gap-3 bg-danger-50 text-danger-700 p-4 rounded-lg mb-6">
          <AlertTriangle size={24} className="shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed">Yakin ingin menghapus <b>{target.name}</b>? Tindakan ini tidak dapat dibatalkan.</p>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={() => setTarget(null)} className="px-5 py-2.5 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50" disabled={isDeleting}>Batal</button>
          <button onClick={onConfirm} disabled={isDeleting} className="px-5 py-2.5 bg-danger-600 text-white rounded-lg font-semibold hover:bg-danger-700 disabled:opacity-50 flex items-center gap-2">
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CloneModal({ showClone, setShowClone, selectedPeriode, periodeList, onCloneSuccess }: any) {
  const [sourcePeriode, setSourcePeriode] = useState("");
  if (!showClone) return null;
  const handleClone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourcePeriode) return toast.error("Pilih periode sumber.");
    if (sourcePeriode === selectedPeriode) return toast.error("Periode sumber tidak boleh sama dengan tujuan.");
    try {
      const res = await api.post("/admin/survei/pertanyaan/clone", { dari_periode_id: sourcePeriode, ke_periode_id: selectedPeriode });
      toast.success(res.data?.message || "Berhasil menyalin.");
      setShowClone(false);
      onCloneSuccess();
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menyalin."); }
  };
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h3 className="font-bold text-base mb-4 border-b pb-2">Salin Pertanyaan</h3>
        <form onSubmit={handleClone} className="space-y-4 text-sm">
          <div><label className="block mb-2 font-medium">Pilih Periode Sumber</label><select required className="w-full border border-gray-300 rounded-lg p-3" value={sourcePeriode} onChange={e => setSourcePeriode(e.target.value)}><option value="">— Pilih Periode —</option>{periodeList.filter((p: any) => p.id !== selectedPeriode).map((p: any) => <option key={p.id} value={p.id}>{p.nama}</option>)}</select></div>
          <div className="bg-primary-50 text-primary-800 p-3 rounded-lg text-xs">Pertanyaan akan disalin ke: <b>{periodeList.find((p: any) => p.id === selectedPeriode)?.nama}</b></div>
          <div className="pt-4 flex justify-end gap-2"><button type="button" onClick={() => setShowClone(false)} className="px-4 py-2 border rounded-lg font-semibold">Batal</button><button type="submit" className="px-4 py-2 bg-primary-700 text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-primary-800"><Copy size={16}/> Salin</button></div>
        </form>
      </div>
    </div>
  );
}