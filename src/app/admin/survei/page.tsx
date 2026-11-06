"use client";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { FormModal, DetailRespondenModal, DeleteRespondenModal, ForceDeleteRespondenModal, DeleteEntityModal, CloneModal } from "@/components/admin/survei/SurveiModals";
import TabHasil from "@/components/admin/survei/TabHasil";
import TabPeriode from "@/components/admin/survei/TabPeriode";
import TabPertanyaan from "@/components/admin/survei/TabPertanyaan";
import TabLayanan from "@/components/admin/survei/TabLayanan";

const TABS = ["Hasil & Perbandingan", "Periode Triwulan", "Pertanyaan", "Jenis Layanan"];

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
  const [forceDeleteTarget, setForceDeleteTarget] = useState<{ id: string, nama: string } | null>(null); 
  const [deleteEntityTarget, setDeleteEntityTarget] = useState<{ type: string, id: string, name: string } | null>(null);
  const [isDeletingEntity, setIsDeletingEntity] = useState(false);
  
  const [showClone, setShowClone] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [showTrash, setShowTrash] = useState(false); 

  const user = useAuthStore((state) => state.user);
  const isSuperAdmin = user?.role === "superadmin";

  const fetchPeriode = () => {
    api.get("/admin/survei/periode").then(res => {
      const list = res.data?.data || [];
      setPeriodeList(list);
      if (list.length > 0 && !selectedPeriode) setSelectedPeriode(list.find((p: any) => p.status === "aktif")?.id || list[0].id);
    }).catch(() => toast.error("Gagal memuat periode"));
  };

  useEffect(() => { fetchPeriode(); }, []);

  useEffect(() => {
    if (!selectedPeriode) return;
    
    const fetchData = async () => {
      try {
        if (activeTab === 0) {
          const urlResponden = `/admin/survei/responden?periode_id=${selectedPeriode}${showTrash ? '&trashed=1' : ''}`;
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
            const ikm = res?.data?.data?.ringkasan?.ikm?.avg_skala_100 || 0;
            const ipkp = res?.data?.data?.ringkasan?.ipkp?.avg_skala_100 || 0;
            const ipak = res?.data?.data?.ringkasan?.ipak?.avg_skala_100 || 0;
            return { name: p.nama, IKM: parseFloat(ikm), IPKP: parseFloat(ipkp), IPAK: parseFloat(ipak) };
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
      } catch { toast.error("Gagal memuat data"); }
    };
    fetchData();
  }, [activeTab, selectedPeriode, showTrash, periodeList]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!modal.data?.id;
    const url = `/admin/survei/${modal.type}${isEdit ? `/${modal.data.id}` : ""}`;
    const payload = { ...formData };
    if (modal.type === "pertanyaan" || modal.type === "jenis-layanan") payload.status = Boolean(payload.status);
    try {
      if (isEdit) await api.put(url, payload); else await api.post(url, payload);
      toast.success("Berhasil disimpan");
      setModal({ type: null, data: null });
      fetchPeriode();
      if (modal.type === "pertanyaan") api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`).then(r => setPertanyaanList(r.data.data));
      if (modal.type === "jenis-layanan") api.get("/admin/survei/jenis-layanan").then(r => setLayananList(r.data.data));
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menyimpan"); }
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
      toast.error(err.response?.data?.message || "Gagal menghapus", { duration: 6000 }); 
    } finally {
      setIsDeletingEntity(false);
    }
  };

 
  const handleDeleteAllPertanyaan = async () => {
    if (!window.confirm("Yakin ingin menghapus SEMUA pertanyaan di periode ini? Tindakan ini tidak dapat dibatalkan.")) return;
    if (!pertanyaanList || pertanyaanList.length === 0) return;

    const tid = toast.loading(`Menghapus ${pertanyaanList.length} pertanyaan...`);

    try {
      await Promise.all(
        pertanyaanList.map((item: any) => 
          api.delete(`/admin/survei/pertanyaan/${item.id}`)
        )
      );

      toast.success("Semua pertanyaan berhasil dihapus!", { id: tid });
      
      const res = await api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`);
      setPertanyaanList(res.data?.data || []);
      
      fetchPeriode(); 
    } catch (error) {
      toast.error("Gagal menghapus beberapa pertanyaan. Coba lagi.", { id: tid });
    }
  };

  const handleToggle = async (type: string, id: string, endpoint: string) => {
    try {
      await api.patch(`/admin/survei/${type}/${id}/${endpoint}`);
      toast.success("Status berubah");
      fetchPeriode();
      if (type === "pertanyaan") api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`).then(r => setPertanyaanList(r.data.data));
      if (type === "jenis-layanan") api.get("/admin/survei/jenis-layanan").then(r => setLayananList(r.data.data));
    } catch { toast.error("Gagal mengubah status"); }
  };

  const confirmDeleteResponden = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/survei/responden/${deleteTarget.id}`);
      toast.success("Responden dipindahkan ke tempat sampah");
      setDeleteTarget(null);
      api.get(`/admin/survei/responden?periode_id=${selectedPeriode}`).then(r => setDataResponden(r.data?.data?.responden || []));
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menghapus"); }
  };

  const handleRestoreResponden = async (id: string) => {
    try {
      await api.post(`/admin/survei/responden/${id}/restore`);
      toast.success("Responden berhasil dipulihkan");
      api.get(`/admin/survei/responden?periode_id=${selectedPeriode}&trashed=1`).then(r => setDataResponden(r.data?.data?.responden || []));
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal memulihkan"); }
  };

  const confirmForceDeleteResponden = async () => {
    if (!forceDeleteTarget) return;
    try {
      await api.delete(`/admin/survei/responden/${forceDeleteTarget.id}/force-delete`);
      toast.success("Responden berhasil dihapus permanen");
      setForceDeleteTarget(null);
      api.get(`/admin/survei/responden?periode_id=${selectedPeriode}&trashed=1`).then(r => setDataResponden(r.data?.data?.responden || []));
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menghapus permanen"); }
  };

  const openModal = (type: string, data: any = null) => {
    setModal({ type, data });
    if (type === "periode") setFormData(data || { nama: "", tahun: "", triwulan: "", tanggal_mulai: "", tanggal_selesai: "", status: "nonaktif" });
    else setFormData(data || { status: true, urutan: 1 });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 relative">
      <div className="mb-2 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Survei</h1>
        {isSuperAdmin && <span className="bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1 rounded-full">Mode Superadmin</span>}
      </div>

      <div className="flex gap-6 border-b border-gray-200">
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setActiveTab(i)} className={`pb-3 text-sm font-semibold border-b-2 ${activeTab === i ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500"}`}>{t}</button>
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
          onRestoreClick={handleRestoreResponden}
          onForceDeleteClick={(id: string, nama: string) => setForceDeleteTarget({ id, nama })} 
          showTrash={showTrash}
          setShowTrash={setShowTrash}
        />
      )}

      {activeTab === 1 && (
        <TabPeriode 
          periodeList={periodeList} 
          openModal={openModal} 
          handleToggle={handleToggle} 
          onDeleteClick={(id: string, name: string) => setDeleteEntityTarget({ type: 'periode', id, name })} 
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
          onDeleteAllClick={handleDeleteAllPertanyaan} 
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

      <FormModal modal={modal} setModal={setModal} formData={formData} setFormData={setFormData} onSave={handleSave} />
      <DetailRespondenModal detailRes={detailRes} setDetailRes={setDetailRes} />
      <DeleteRespondenModal deleteTarget={deleteTarget} setDeleteTarget={setDeleteTarget} onConfirm={confirmDeleteResponden} />
      <ForceDeleteRespondenModal target={forceDeleteTarget} setTarget={setForceDeleteTarget} onConfirm={confirmForceDeleteResponden} />
      <DeleteEntityModal target={deleteEntityTarget} setTarget={setDeleteEntityTarget} onConfirm={confirmDeleteEntity} isDeleting={isDeletingEntity} />
      <CloneModal showClone={showClone} setShowClone={setShowClone} selectedPeriode={selectedPeriode} periodeList={periodeList} onCloneSuccess={() => api.get(`/admin/survei/pertanyaan?periode_id=${selectedPeriode}`).then(r => setPertanyaanList(r.data.data))} />
    </div>
  );
}