// src/app/admin/survei/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { AlertTriangle, X } from "lucide-react";
import { FormModal, DetailRespondenModal, DeleteRespondenModal, DeleteEntityModal, CloneModal } from "@/components/admin/survei/SurveiModals";
import TabHasil from "@/components/admin/survei/TabHasil";
import TabPeriode from "@/components/admin/survei/TabPeriode";
import TabPertanyaan from "@/components/admin/survei/TabPertanyaan";
import TabLayanan from "@/components/admin/survei/TabLayanan";

const TABS = ["Hasil & Perbandingan", "Periode Triwulan", "Pertanyaan", "Jenis Layanan"];

const showApiError = (err: any, fallback = "Terjadi kesalahan") => {
  if (err?.response?.status === 429) {
    toast.error("Terlalu banyak percobaan. Mohon tunggu 1 menit.", { duration: 6000 });
    return;
  }
  if (err?.response?.status === 403) {
    toast.error("Akses ditolak. Hanya Superadmin yang dapat melakukan ini.", { duration: 6000 });
    return;
  }
  if (err?.response?.status === 422) {
    // Utamakan pesan error per-field dari backend (mis. "Nomor urutan ini sudah dipakai...")
    const fieldErrors = err?.response?.data?.errors;
    const firstFieldError = fieldErrors ? (Object.values(fieldErrors)[0] as string[])?.[0] : null;
    toast.error(firstFieldError || err?.response?.data?.message || "Data tidak valid / duplikat.", { duration: 6000 });
    return;
  }
  toast.error(err?.response?.data?.message || fallback, { duration: 6000 });
};

// 🆕 Helper untuk membersihkan angka (mengganti koma jadi titik & parse float)
const safeParseNumber = (val: any): number => {
  if (val === null || val === undefined) return 0;
  const cleanVal = String(val).replace(',', '.');
  const num = parseFloat(cleanVal);
  return isNaN(num) ? 0 : num;
};

export default function AdminSurvei() {
  const [activeTab, setActiveTab] = useState(0);
  const [periodeList, setPeriodeList] = useState<any[]>([]);
  const [selectedPeriode, setSelectedPeriode] = useState("");
  const [dataHasil, setDataHasil] = useState<any>(null);
  const [dataTren, setDataTren] = useState<any>(null);
  const [dataResponden, setDataResponden] = useState<any[]>([]);
  const [pertanyaanList, setPertanyaanList] = useState<any[]>([]);
  const [layananList, setLayananList] = useState<any[]>([]);

  const [modal, setModal] = useState<{ type: string | null, data: any }>({ type: null, data: null });
  const [detailRes, setDetailRes] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string, nama: string } | null>(null);

  const [deleteEntityTarget, setDeleteEntityTarget] = useState<{ type: string, id: string, name: string } | null>(null);
  const [isDeletingEntity, setIsDeletingEntity] = useState(false);

  const [showClone, setShowClone] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const [showTrashModal, setShowTrashModal] = useState(false);
  const [trashedResponden, setTrashedResponden] = useState<any[]>([]);
  const [isLoadingTrashed, setIsLoadingTrashed] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const user = useAuthStore((state) => state.user);
  const isSuperAdmin = user?.role === "superadmin";

  const fetchPeriode = () => {
    api.get("/admin/survei/periode").then(res => {
      const list = res.data?.data || [];
      setPeriodeList(list);
      if (list.length > 0 && !selectedPeriode)
        setSelectedPeriode(list.find((p: any) => p.status === "aktif")?.id || list[0].id);
    }).catch((err) => showApiError(err, "Gagal memuat periode"));
  };

  useEffect(() => { fetchPeriode(); }, []);

  useEffect(() => {
    if (!selectedPeriode) return;

    const fetchData = async () => {
      try {
        if (activeTab === 0) {
          const urlResponden = `/admin/survei/responden?periode_id=${selectedPeriode}`;
          const [resH, resR] = await Promise.all([
            api.get(`/admin/survei/hasil?periode_id=${selectedPeriode}`),
            api.get(urlResponden)
          ]);
          setDataHasil(resH.data?.data || null);
          setDataResponden(resR.data?.data?.responden || []);

          const last5 = [...periodeList].slice(-5).reverse();
          const hasilPromises = last5.map(p => api.get(`/admin/survei/hasil?periode_id=${p.id}`).catch(() => null));
          const hasilResults = await Promise.all(hasilPromises);

          const manualTren = hasilResults.map((res, i) => {
            const p = last5[i];
            // Gunakan safeParseNumber agar aman jika data null atau string koma
            const ikm = safeParseNumber(res?.data?.data?.ringkasan?.ikm?.avg_skala_100);
            const ipkp = safeParseNumber(res?.data?.data?.ringkasan?.ipkp?.avg_skala_100);
            const ipak = safeParseNumber(res?.data?.data?.ringkasan?.ipak?.avg_skala_100);
            return { name: p.nama, IKM: ikm, IPKP: ipkp, IPAK: ipak };
          });

          setDataTren({
            labels: last5.map(p => p.nama),
            ikm: manualTren.map(t => t.IKM),
            ipkp: manualTren.map(t => t.IPKP),
            ipak: manualTren.map(t => t.IPAK)
          });

        } else if (activeTab === 2) {
          const res = await api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`);
          setPertanyaanList(res.data?.data || []);
        } else if (activeTab === 3) {
          const res = await api.get("/admin/survei/jenis-layanan");
          setLayananList(res.data?.data || []);
        }
      } catch (err: any) {
        showApiError(err, "Gagal memuat data");
      }
    };
    fetchData();
  }, [activeTab, selectedPeriode, periodeList]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!modal.data?.id;
    const url = `/admin/survei/${modal.type}${isEdit ? `/${modal.data.id}` : ""}`;
    const payload = { ...formData };
    setFormErrors({});
    if (modal.type === "pertanyaan" || modal.type === "jenis-layanan") payload.status = Boolean(payload.status);
    try {
      if (isEdit) await api.put(url, payload); else await api.post(url, payload);
      toast.success("Berhasil disimpan");
      setModal({ type: null, data: null });
      fetchPeriode();
      if (modal.type === "pertanyaan") api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`).then(r => setPertanyaanList(r.data.data));
      if (modal.type === "jenis-layanan") api.get("/admin/survei/jenis-layanan").then(r => setLayananList(r.data.data));
    } catch (err: any) {
      // Error urutan ditampilkan langsung merah di kolomnya, tanpa toast
      const urutanError = err?.response?.status === 422 ? err?.response?.data?.errors?.urutan?.[0] : null;
      if (urutanError) setFormErrors({ urutan: urutanError });
      else showApiError(err, "Gagal menyimpan");
    }
  };

  const confirmDeleteEntity = async () => {
    if (!deleteEntityTarget) return;
    setIsDeletingEntity(true);
    try {
      await api.delete(`/admin/survei/${deleteEntityTarget.type}/${deleteEntityTarget.id}`);
      toast.success(`Berhasil menghapus ${deleteEntityTarget.type}`);
      setDeleteEntityTarget(null);
      fetchPeriode();
      if (deleteEntityTarget.type === "pertanyaan") setPertanyaanList(prev => prev.filter(x => x.id !== deleteEntityTarget.id));
      if (deleteEntityTarget.type === "jenis-layanan") setLayananList(prev => prev.filter(x => x.id !== deleteEntityTarget.id));
    } catch (err: any) {
      showApiError(err, "Gagal menghapus");
    } finally {
      setIsDeletingEntity(false);
    }
  };

  const executeDeleteAllPertanyaan = async () => {
    if (!pertanyaanList || pertanyaanList.length === 0) {
      setShowDeleteAllConfirm(false);
      return;
    }

    setIsDeletingAll(true);
    const tid = toast.loading(`Menghapus ${pertanyaanList.length} pertanyaan...`);

    try {
      await Promise.all(
        pertanyaanList.map((item: any) => api.delete(`/admin/survei/pertanyaan/${item.id}`))
      );

      toast.success("Semua pertanyaan berhasil dihapus!", { id: tid });

      const res = await api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`);
      setPertanyaanList(res.data?.data || []);

      fetchPeriode();
    } catch (err: any) {
      if (err?.response?.status === 429) {
        toast.error("Terlalu banyak percobaan. Mohon tunggu 1 menit.", { id: tid, duration: 6000 });
      } else {
        toast.error("Gagal menghapus beberapa pertanyaan. Coba lagi.", { id: tid });
      }
    } finally {
      setIsDeletingAll(false);
      setShowDeleteAllConfirm(false);
    }
  };

  const handleToggle = async (type: string, id: string, endpoint: string) => {
    try {
      await api.patch(`/admin/survei/${type}/${id}/${endpoint}`);
      toast.success("Status berubah");
      fetchPeriode();
      if (type === "pertanyaan") api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`).then(r => setPertanyaanList(r.data.data));
      if (type === "jenis-layanan") api.get("/admin/survei/jenis-layanan").then(r => setLayananList(r.data.data));
    } catch (err: any) { showApiError(err, "Gagal mengubah status"); }
  };

  const confirmDeleteResponden = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/survei/responden/${deleteTarget.id}`);
      toast.success("Responden berhasil dihapus");
      setDeleteTarget(null);
      api.get(`/admin/survei/responden?periode_id=${selectedPeriode}`).then(r => setDataResponden(r.data?.data?.responden || []));
    } catch (err: any) { 
      showApiError(err, "Gagal menghapus responden"); 
    }
  };

  const openModal = (type: string, data: any = null) => {
    setModal({ type, data });
    setFormErrors({});
    if (type === "periode") setFormData(data || { nama: "", tahun: "", triwulan: "", tanggal_mulai: "", tanggal_selesai: "", status: "nonaktif" });
    else setFormData(data || { status: true, urutan: 1 });
  };

  const handleOpenTrash = async () => {
    setShowTrashModal(true);
    setIsLoadingTrashed(true);
    try {
      const res = await api.get(`/admin/survei/responden-trash?periode_id=${selectedPeriode}`);
      setTrashedResponden(res.data.data || []);
    } catch (err: any) {
      showApiError(err, "Gagal memuat tempat sampah");
    } finally {
      setIsLoadingTrashed(false);
    }
  };

  const handleRestoreResponden = async (id: string) => {
    setRestoringId(id);
    try {
      await api.post(`/admin/survei/responden/${id}/restore`);
      toast.success("Responden berhasil dipulihkan");
      
      const res = await api.get(`/admin/survei/responden-trash?periode_id=${selectedPeriode}`);
      setTrashedResponden(res.data.data || []);
      
      api.get(`/admin/survei/responden?periode_id=${selectedPeriode}`).then(r => setDataResponden(r.data?.data?.responden || []));
    } catch (err: any) {
      showApiError(err, "Gagal memulihkan responden");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="-mt-6 px-6 pb-6 max-w-7xl mx-auto space-y-6 relative">
      <div className="mb-2 flex justify-between items-center mt-2">
        <h1 className="text-xl font-bold text-gray-900">Kelola Survei</h1>
        {/* {isSuperAdmin && <span className="bg-primary-100 text-primary-700 text-xs font-bold px-3 py-1 rounded-full">Mode Superadmin</span>} */}
      </div>

      <div className="flex gap-6 border-b border-gray-200 overflow-x-auto">
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setActiveTab(i)} className={`pb-3 text-sm font-semibold border-b-2 whitespace-nowrap ${activeTab === i ? "border-primary-600 text-primary-600" : "border-transparent text-gray-500"}`}>{t}</button>
        ))}
      </div>

      {activeTab === 0 && (
        <TabHasil
          dataHasil={dataHasil}
          dataTren={dataTren}
          dataResponden={dataResponden}
          selectedPeriode={selectedPeriode}
          setSelectedPeriode={setSelectedPeriode}
          periodeList={periodeList}
          isSuperAdmin={isSuperAdmin}
          onDetailClick={(id: string) => api.get(`/admin/survei/responden/${id}`).then(r => setDetailRes(r.data.data))}
          onSoftDeleteClick={(id: string, nama: string) => setDeleteTarget({ id, nama })}
          onOpenTrash={handleOpenTrash} 
        />
      )}

      {activeTab === 1 && (
        <TabPeriode
          periodeList={periodeList}
          openModal={openModal}
          handleToggle={handleToggle}
          onDeleteClick={(id: string, name: string) => setDeleteEntityTarget({ type: 'periode', id, name })}
          onSetupSuccess={fetchPeriode}
        />
      )}

      {activeTab === 2 && (
        <TabPertanyaan
          pertanyaanList={pertanyaanList}
          periodeList={periodeList}
          selectedPeriode={selectedPeriode}
          setSelectedPeriode={setSelectedPeriode}
          openModal={openModal}
          setShowClone={setShowClone}
          handleToggle={handleToggle}
          onDeleteClick={(id: string, name: string) => setDeleteEntityTarget({ type: 'pertanyaan', id, name })}
          onDeleteAllClick={() => setShowDeleteAllConfirm(true)}
        />
      )}

      {activeTab === 3 && (
        <TabLayanan
          layananList={layananList}
          openModal={openModal}
          handleToggle={handleToggle}
          onDeleteClick={(id: string, name: string) => setDeleteEntityTarget({ type: 'jenis-layanan', id, name })}
        />
      )}

      <FormModal modal={modal} setModal={setModal} formData={formData} setFormData={setFormData} onSave={handleSave} layananList={layananList} formErrors={formErrors} setFormErrors={setFormErrors} />
      <DetailRespondenModal detailRes={detailRes} setDetailRes={setDetailRes} />
      <DeleteRespondenModal deleteTarget={deleteTarget} setDeleteTarget={setDeleteTarget} onConfirm={confirmDeleteResponden} />
      <DeleteEntityModal target={deleteEntityTarget} setTarget={setDeleteEntityTarget} onConfirm={confirmDeleteEntity} isDeleting={isDeletingEntity} />
      <CloneModal showClone={showClone} setShowClone={setShowClone} selectedPeriode={selectedPeriode} periodeList={periodeList} onCloneSuccess={() => api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`).then(r => setPertanyaanList(r.data.data))} />

      {showDeleteAllConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 relative animate-fadeIn">
            <button
              onClick={() => !isDeletingAll && setShowDeleteAllConfirm(false)}
              disabled={isDeletingAll}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-danger-50 text-danger-500 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Hapus Semua Pertanyaan?</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-1">
                Anda akan menghapus <span className="font-bold text-danger-600">{pertanyaanList?.length || 0} pertanyaan</span> pada periode ini.
              </p>
              <p className="text-xs text-gray-500 mb-6">
                Tindakan ini tidak dapat dibatalkan.
              </p>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setShowDeleteAllConfirm(false)}
                  disabled={isDeletingAll}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={executeDeleteAllPertanyaan}
                  disabled={isDeletingAll}
                  className="flex-1 px-4 py-2.5 bg-danger-600 text-white rounded-lg text-sm font-semibold hover:bg-danger-700 disabled:opacity-50"
                >
                  {isDeletingAll ? "Menghapus..." : "Ya, Hapus Semua"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showTrashModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl p-6 relative animate-fadeIn flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center mb-4 pb-4 border-b">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warning-500"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                Responden Terhapus (Tempat Sampah)
              </h3>
              <button onClick={() => setShowTrashModal(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1">
              {isLoadingTrashed ? (
                <p className="text-center py-10 text-gray-500">Memuat data...</p>
              ) : trashedResponden.length === 0 ? (
                <p className="text-center py-10 text-gray-500">Tidak ada responden yang dihapus.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-4 border-b">Nama</th>
                      <th className="p-4 border-b">No. HP</th>
                      <th className="p-4 border-b">Layanan</th>
                      <th className="p-4 border-b">Tgl Dihapus</th>
                      <th className="p-4 border-b text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trashedResponden.map((r: any) => {
                      let tanggalRapi = r.deleted_at;
                      if (tanggalRapi) {
                        try {
                          tanggalRapi = new Date(tanggalRapi).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          });
                        } catch (e) {}
                      }

                      return (
                        <tr key={r.id} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-medium">{r.nama_pengisi}</td>
                          <td className="p-4">{r.no_hp}</td>
                          <td className="p-4">{r.jenis_layanan}</td>
                          <td className="p-4 text-gray-500">{tanggalRapi}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleRestoreResponden(r.id)}
                              disabled={restoringId === r.id}
                              className="bg-primary-50 text-primary-600 hover:bg-primary-100 px-4 py-2 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50"
                            >
                              {restoringId === r.id ? "Memulihkan..." : "Pulihkan"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}