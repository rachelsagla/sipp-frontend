// src/components/admin/survei/TabHasil.tsx
"use client";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { FileText, Eye, Trash2, Calendar, Loader2, Download, FileSpreadsheet, FileIcon, RotateCcw, Inbox, X } from "lucide-react";
import toast from "react-hot-toast";
import { getExportPreview, exportSurveiExcel, exportSurveiPdf, getTrashedResponden, restoreResponden } from "@/lib/api/survey";

const COLORS = ["#1e3a8a", "#3b82f6", "#93c5fd", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const BULAN_LABEL = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

function formatBulan(bulan: string) {
  const [y, m] = (bulan || "").split("-");
  const idx = parseInt(m, 10) - 1;
  return `${BULAN_LABEL[idx] ?? "-"} ${y ?? ""}`;
}

// Ubah waktu dari backend (ISO) ke format WITA, contoh: "4 Des 2026, 18:50 WITA"
function formatWita(value: any) {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")} WITA`;
}

export default function TabHasil({
  dataHasil, dataTren, dataResponden, selectedPeriode, setSelectedPeriode,
  periodeList, isSuperAdmin, onDetailClick, onSoftDeleteClick, onOpenTrash
}: any) {
  const [activeType, setActiveType] = useState<"IKM" | "IPKP" | "IPAK">("IKM");

  const [previewList, setPreviewList] = useState<any[]>([]);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false); 

  const [loadingExcel, setLoadingExcel] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState<string | null>(null);

  //  State Tempat Sampah 
  const [showTrash, setShowTrash] = useState(false);
  const [trashedData, setTrashedData] = useState<any[]>([]);
  const [isFetchingTrash, setIsFetchingTrash] = useState(false);

  const fetchTrashData = async () => {
    setIsFetchingTrash(true);
    try {
      const res = await getTrashedResponden(selectedPeriode);
      setTrashedData(res?.responden || res || []);
    } catch (error) {
      toast.error("Gagal memuat tempat sampah");
    } finally {
      setIsFetchingTrash(false);
    }
  };

  useEffect(() => {
    if (showTrash) fetchTrashData();
  }, [showTrash, selectedPeriode]);

  const handleRestore = async (id: string) => {
    try {
      await restoreResponden(id);
      toast.success("Responden berhasil dipulihkan");
      fetchTrashData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal memulihkan data");
    }
  };

  const displayData = showTrash ? trashedData : dataResponden;

  const getMutu = (skor: number) => {
    if (skor >= 88.31) return { huruf: "A", warna: "bg-success-700" };
    if (skor >= 76.61) return { huruf: "B", warna: "bg-primary-500" };
    if (skor >= 65.00) return { huruf: "C", warna: "bg-warning-500" };
    return { huruf: "D", warna: "bg-danger-500" };
  };

  const chartTren = (dataTren?.labels || []).map((l: string, i: number) => {
    const typeKey = activeType.toLowerCase();
    let val = dataTren?.[typeKey]?.[i];
    
    const cleanVal = String(val || 0).replace(',', '.');
    const finalNum = parseFloat(cleanVal);

    return { name: l, Skor: isNaN(finalNum) ? 0 : finalNum };
  });

  useEffect(() => {
    if (!selectedPeriode) { setPreviewList([]); return; }
    setLoadingPreview(true);
    getExportPreview(selectedPeriode, activeType)
      .then((d) => setPreviewList(Array.isArray(d?.per_bulan) ? d.per_bulan : []))
      .catch((err) => {
        setPreviewList([]);
        if (err?.response?.status === 429) {
          toast.error("Terlalu banyak permintaan. Mohon tunggu 1 menit.", { duration: 6000 });
        } else {
          toast.error(err?.response?.data?.message || "Gagal memuat preview export");
        }
      })
      .finally(() => setLoadingPreview(false));
  }, [selectedPeriode, activeType]);

  const handleExport = async (type: "excel" | "pdf", bulan?: string) => {
    if (!selectedPeriode) { toast.error("Pilih periode terlebih dahulu."); return; }
    
    if (type === "excel") setLoadingExcel(bulan ?? "semua");
    else setLoadingPdf(bulan ?? "semua");

    const tid = toast.loading(
      `Menyiapkan ${type.toUpperCase()} ${activeType}${bulan ? ` • ${formatBulan(bulan)}` : " • Semua Bulan"}...`
    );

    try {
      const res = type === "excel"
        ? await exportSurveiExcel(selectedPeriode, activeType, bulan)
        : await exportSurveiPdf(selectedPeriode, activeType, bulan);

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `survei-${activeType.toLowerCase()}-${selectedPeriode}${bulan ? `-${bulan}` : ""}.${type === "excel" ? "xlsx" : "pdf"}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Berhasil diunduh", { id: tid });
    } catch (error: any) {
      if (error?.response?.status === 429) {
        toast.error("Terlalu banyak percobaan export. Mohon tunggu 1 menit.", { id: tid, duration: 6000 });
        return;
      }
      let msg = `Gagal mengunduh ${type.toUpperCase()}.`;
      if (error?.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const json = JSON.parse(text);
          msg = json?.message || msg;
        } catch {}
      } else if (error?.response?.data?.message) {
        msg = error.response.data.message;
      }
      toast.error(msg, { id: tid, duration: 6000 });
    } finally {
      if (type === "excel") setLoadingExcel(null);
      else setLoadingPdf(null);
    }
  };

  const renderDonut = (data: any[], title: string) => {
    const total = data.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
    return (
      <div className="flex flex-col items-center w-full bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">{title}</h4>
        
        <div className="flex flex-col sm:flex-row items-center gap-6 w-full justify-center">
          
          <div className="relative w-32 h-32 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.filter((d) => d.value > 0)} innerRadius={45} outerRadius={60} dataKey="value" stroke="none" paddingAngle={3}>
                  {data.filter((d) => d.value > 0).map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-gray-900">{total}</span>
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Total</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 flex-1 w-full">
            {data.map((d, i) => (
              <div key={i} className="flex items-center justify-between gap-1 text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: d.value > 0 ? COLORS[i % COLORS.length] : "#e5e7eb" }}></div>
                  <span className="text-gray-600 truncate">{d.name}</span>
                </div>
                <span className="font-bold text-gray-800 tabular-nums">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative">
      {!showTrash && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-sm font-semibold text-gray-600 whitespace-nowrap">Periode:</span>
                <select
                  className="w-full sm:w-auto border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  value={selectedPeriode}
                  onChange={(e) => setSelectedPeriode(e.target.value)}
                >
                  {(periodeList || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama} ({p.status})</option>
                  ))}
                </select>
              </div>
              
              {/* 🆕 TOMBOL EXPORT & PREVIEW BARU */}
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setIsExportModalOpen(true)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary-50 text-primary-700 border border-primary-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-100 transition-colors"
                >
                  <Calendar size={16} /> Export Per Bulan
                </button>
                <button
                  onClick={() => handleExport("excel")}
                  disabled={loadingExcel !== null || loadingPdf !== null}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-2 bg-success-50 text-success-700 border border-success-200 px-4 py-2 rounded-lg text-sm font-semibold enabled:hover:bg-success-100 transition-colors disabled:cursor-not-allowed ${loadingExcel === "semua" ? "opacity-60" : ""}`}
                >
                  {loadingExcel === "semua" ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
                  Semua (Excel)
                </button>
                <button
                  onClick={() => handleExport("pdf")}
                  disabled={loadingExcel !== null || loadingPdf !== null}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-2 bg-danger-50 text-danger-700 border border-danger-200 px-4 py-2 rounded-lg text-sm font-semibold enabled:hover:bg-danger-100 transition-colors disabled:cursor-not-allowed ${loadingPdf === "semua" ? "opacity-60" : ""}`}
                >
                  {loadingPdf === "semua" ? <Loader2 size={16} className="animate-spin" /> : <FileIcon size={16} />}
                  Semua (PDF)
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {["IKM", "IPKP", "IPAK"].map(type => {
              const isActive = activeType === type;
              const key = type.toLowerCase();
              return (
                <div
                  key={type}
                  onClick={() => setActiveType(type as any)}
                  className={`cursor-pointer transition-all duration-200 bg-white p-5 rounded-xl border-2 shadow-sm ${
                    isActive
                      ? 'border-primary-600 ring-2 ring-primary-100 transform scale-[1.02]'
                      : 'border-gray-200 hover:border-primary-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className={`font-bold uppercase text-base ${isActive ? 'text-primary-700' : 'text-gray-500'}`}>{type}</h3>
                    <div className={`w-8 h-8 text-white rounded-full flex items-center justify-center font-bold text-sm ${isActive ? 'bg-primary-700' : 'bg-success-500'}`}>
                      {dataHasil?.ringkasan?.[key]?.mutu?.huruf || "A"}
                    </div>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className={`text-2xl font-extrabold ${isActive ? 'text-gray-900' : 'text-gray-600'}`}>
                      {dataHasil?.ringkasan?.[key]?.avg_skala_100 || "0.00"}
                    </span>
                    <span className="text-xs text-gray-500">skala 100</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800 text-base mb-6">Perbandingan {activeType} Antar Triwulan</h3>
            <div className="h-64 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartTren} barSize={60}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} formatter={(value: any) => value === 0 ? "-" : value} />
                  <Bar dataKey="Skor" radius={[4, 4, 0, 0]}>
                    {chartTren.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={index === chartTren.length - 1 ? "#1e3a8a" : "#93c5fd"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-gray-50 text-gray-600"><tr><th className="p-3 border-b border-gray-200">Periode</th><th className="p-3 border-b border-gray-200">Skala 100</th><th className="p-3 border-b border-gray-200">Mutu</th></tr></thead>
              <tbody>
                {chartTren.map((row: any, i: number) => {
                  const hasData = row.Skor > 0;
                  const mutu = getMutu(row.Skor);

                  return (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="p-3 font-medium">{row.name}</td>
                      <td className="p-3 font-bold">{row.Skor.toFixed(2)}</td>
                      <td className="p-3">
                        {hasData ? (
                          <span className={`${mutu.warna} text-white text-xs font-bold w-6 h-6 inline-flex items-center justify-center rounded-full`}>
                            {mutu.huruf}
                          </span>
                        ) : (
                          <span className="bg-gray-500 text-white text-xs font-bold w-6 h-6 inline-flex items-center justify-center rounded-full">
                            -
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800 text-base mb-6">Demografi Responden</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(() => {
                let L=0, P=0;
                let u2035=0, u3650=0, u5165=0;
                let tk=0, sd=0, smp=0, sma=0, d123=0, d4s1=0, s2=0, s3=0;
                let asn=0, swasta=0, pelajar=0, pensiun=0, tni=0, wirausaha=0, petani=0, lainnya=0, polri=0, irt=0, freelance=0;
                let difYa=0, difTidak=0;
                let difFisik=0, difIntelektual=0, difMental=0, difSensorik=0;

                (dataResponden || []).forEach((r: any) => {
                  if (r.jenis_kelamin === 'L') L++;
                  else if (r.jenis_kelamin === 'P') P++;

                  const umur = parseInt(r.umur);
                  if (umur >= 20 && umur <= 35) u2035++;
                  else if (umur >= 36 && umur <= 50) u3650++;
                  else if (umur >= 51 && umur <= 65) u5165++;

                  const pend = r.pendidikan || r.pendidikan_terakhir;
                  if (pend === 'Tidak sekolah') tk++;
                  else if (pend === 'SD/Sederajat') sd++;
                  else if (pend === 'SMP/Sederajat') smp++;
                  else if (pend === 'SMA/Sederajat') sma++;
                  else if (pend === 'D1/D2/D3') d123++;
                  else if (pend === 'D4/S1') d4s1++;
                  else if (pend === 'S2') s2++;
                  else if (pend === 'S3') s3++;

                  if (r.pekerjaan === 'ASN') asn++;
                  else if (r.pekerjaan === 'Swasta') swasta++;
                  else if (r.pekerjaan === 'Pelajar/Mahasiswa') pelajar++;
                  else if (r.pekerjaan === 'Pensiun') pensiun++;
                  else if (r.pekerjaan === 'TNI') tni++;
                  else if (r.pekerjaan === 'Wirausaha') wirausaha++;
                  else if (r.pekerjaan === 'Petani/Nelayan') petani++;
                  else if (r.pekerjaan === 'Lainnya') lainnya++;
                  else if (r.pekerjaan === 'POLRI') polri++;
                  else if (r.pekerjaan === 'Ibu Rumah Tangga') irt++;
                  else if (r.pekerjaan === 'Pekerja Lepas/Freelance') freelance++;

                  if (r.is_disabilitas) {
                    difYa++;
                    if (r.jenis_disabilitas === 'Fisik') difFisik++;
                    else if (r.jenis_disabilitas === 'Intelektual') difIntelektual++;
                    else if (r.jenis_disabilitas === 'Mental') difMental++;
                    else if (r.jenis_disabilitas === 'Sensorik') difSensorik++;
                  } else {
                    difTidak++;
                  }
                });

                return (
                  <>
                    {renderDonut([{ name: "Laki-laki", value: L }, { name: "Perempuan", value: P }], "Jenis Kelamin")}
                    {renderDonut([{ name: "20-35 Thn", value: u2035 }, { name: "36-50 Thn", value: u3650 }, { name: "51-65 Thn", value: u5165 }], "Kelompok Umur")}
                    {renderDonut([
                      { name: "Tdk Sekolah", value: tk }, { name: "SD", value: sd }, { name: "SMP", value: smp }, 
                      { name: "SMA", value: sma }, { name: "D1-D3", value: d123 }, { name: "D4/S1", value: d4s1 },
                      { name: "S2", value: s2 }, { name: "S3", value: s3 }
                    ], "Pendidikan")}
                    {renderDonut([
                      { name: "ASN", value: asn }, { name: "Swasta", value: swasta }, { name: "Pelajar/Mhs", value: pelajar },
                      { name: "Pensiun", value: pensiun }, { name: "TNI", value: tni }, { name: "Wirausaha", value: wirausaha },
                      { name: "Petani/Nelayan", value: petani }, { name: "Lainnya", value: lainnya }, { name: "POLRI", value: polri },
                      { name: "IRT", value: irt }, { name: "Freelance", value: freelance }
                    ], "Pekerjaan")}
                    {renderDonut([{ name: "Ya", value: difYa }, { name: "Tidak", value: difTidak }], "Disabilitas")}
                    {renderDonut([
                      { name: "Fisik", value: difFisik }, { name: "Intelektual", value: difIntelektual },
                      { name: "Mental", value: difMental }, { name: "Sensorik", value: difSensorik }
                    ], "Jenis Disabilitas")}
                  </>
                );
              })()}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800 text-base mb-6">Nilai per Pertanyaan {activeType}</h3>
            <div className="space-y-4">
              {(dataHasil?.statistik_per_pertanyaan || [])
                .filter((q: any) => q.dipakai_untuk?.includes(activeType))
                .map((q: any, i: number) => {
                  const isIkm = activeType === 'IKM';
                  const skorSpesifik = isIkm
                    ? q.per_jenis?.[activeType]?.avg_skala_4
                    : q.per_jenis?.[activeType]?.avg_skala_6;

                  const skor = skorSpesifik ?? 0;
                  const maxSkala = isIkm ? 4 : 6;

                  if (skor === 0) return null;

                  const persentase = (skor / maxSkala) * 100;

                  return (
                    <div key={q.pertanyaan_id || i}>
                      <div className="flex justify-between text-xs mb-1.5 font-medium items-center">
                        <span className="text-gray-700">{i + 1}. {q.teks_pertanyaan}</span>
                        <span className="text-success-600 font-bold bg-success-50 px-2.5 py-1 rounded-md whitespace-nowrap">
                          {Number(skor).toFixed(2)} <span className="text-[10px] text-success-500 font-normal">/ {maxSkala}</span>
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-success-500 h-2.5 rounded-full transition-all duration-500" 
                          style={{ width: `${persentase}%` }}
                        ></div>
                      </div>
                    </div>
                  );
              })}

              {(dataHasil?.statistik_per_pertanyaan || []).filter((q: any) => {
                const isUsed = q.dipakai_untuk?.includes(activeType);
                const skor = activeType === 'IKM' ? q.per_jenis?.IKM?.avg_skala_4 : q.per_jenis?.[activeType]?.avg_skala_6;
                return isUsed && Number(skor ?? 0) > 0;
              }).length === 0 && (
                <p className="text-sm text-gray-500 italic text-center py-4">Belum ada data untuk {activeType} pada periode ini.</p>
              )}
            </div>
          </div>
        </>
      )}

      {/* DAFTAR RESPONDEN */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b pb-4">
          <div>
            <h3 className="font-bold text-gray-800 text-base">{showTrash ? "Responden Terhapus (Tempat Sampah)" : "Daftar Responden"}</h3>
            <p className="text-xs text-gray-500">{showTrash ? "Data yang di-soft delete." : "Data responden yang masih aktif."}</p>
          </div>
          
          {isSuperAdmin && (
            <button onClick={() => setShowTrash(!showTrash)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${showTrash ? 'bg-primary-50 text-primary-700' : 'bg-warning-50 text-warning-700 hover:bg-warning-100'}`}>
              <Inbox size={16} /> {showTrash ? "Kembali ke Responden Aktif" : "Lihat Tempat Sampah"}
            </button>
          )}
        </div>

        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3 border-b border-gray-200">Nama</th>
              <th className="p-3 border-b border-gray-200">JK</th>
              <th className="p-3 border-b border-gray-200">Umur</th>
              <th className="p-3 border-b border-gray-200">Pendidikan</th>
              <th className="p-3 border-b border-gray-200">Pekerjaan</th>
              <th className="p-3 border-b border-gray-200">Disabilitas</th>
              <th className="p-3 border-b border-gray-200">Layanan</th>
              <th className="p-3 border-b border-gray-200">Waktu Submit</th>
              <th className="p-3 border-b border-gray-200 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {isFetchingTrash ? (
              <tr><td colSpan={9} className="text-center p-6 text-gray-500">Memuat tempat sampah...</td></tr>
            ) : displayData.length === 0 ? (
              <tr><td colSpan={9} className="text-center p-6 text-gray-500">{showTrash ? "Tempat sampah kosong." : "Belum ada responden aktif."}</td></tr>
            ) : (
              displayData.map((r: any) => (
                <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-3 font-medium">{r.nama || r.nama_pengisi}</td>
                  <td className="p-3">{r.jenis_kelamin}</td>
                  <td className="p-3">{r.umur}</td>
                  <td className="p-3">{r.pendidikan || r.pendidikan_terakhir}</td>
                  <td className="p-3">{r.pekerjaan || '-'}</td>
                  <td className="p-3">{r.is_disabilitas ? `Ya - ${r.jenis_disabilitas}` : 'Tidak'}</td>
                  <td className="p-3">{r.jenis_layanan}</td>
                  <td className="p-3 text-gray-500">{formatWita(r.submitted_at)}</td>
                  <td className="p-3 text-center flex items-center justify-center gap-2">
                    {!showTrash ? (
                      <>
                        <button onClick={() => onDetailClick(r.id)} className="text-primary-500 hover:text-primary-700 bg-primary-50 p-1.5 rounded-md transition-colors" title="Lihat Detail"><Eye size={16} /></button>
                        {isSuperAdmin && (<button onClick={() => onSoftDeleteClick(r.id, r.nama || r.nama_pengisi)} className="text-warning-500 hover:text-warning-700 bg-warning-50 p-1.5 rounded-md transition-colors" title="Hapus Responden"><Trash2 size={16} /></button>)}
                      </>
                    ) : (
                      <button onClick={() => handleRestore(r.id)} className="text-success-600 hover:text-success-800 bg-success-50 p-1.5 rounded-md transition-colors" title="Pulihkan Data"><RotateCcw size={16} /></button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 🆕 MODAL EXPORT PER BULAN (Gaya Pengaduan) */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="text-primary-600" size={24} />
                Export Laporan per Bulan ({activeType})
              </h3>
              <button onClick={() => setIsExportModalOpen(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {loadingPreview ? (
                <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                  <Loader2 className="animate-spin mb-3" size={32} />
                  <p>Mengecek ketersediaan data...</p>
                </div>
              ) : previewList.length === 0 ? (
                <div className="bg-gray-50 border border-gray-100 rounded-lg p-8 text-center text-gray-500">
                  Belum ada data responden untuk periode ini.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {previewList.map((row: any) => (
                    <div
                      key={row.bulan}
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
                        row.bisa_export
                          ? "border-gray-200 bg-white hover:border-primary-300 hover:shadow-sm"
                          : "border-gray-100 bg-gray-50 opacity-70"
                      }`}
                    >
                      <div className="flex items-center gap-4 mb-3 sm:mb-0 w-full sm:w-auto">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${row.bisa_export ? 'bg-primary-50 text-primary-600' : 'bg-gray-200 text-gray-400'}`}>
                          <Calendar size={22} />
                        </div>
                        <div>
                          <p className={`text-base font-bold ${row.bisa_export ? 'text-gray-900' : 'text-gray-500'}`}>{formatBulan(row.bulan)}</p>
                          <p className="text-xs font-medium text-gray-500 mt-0.5">{row.jumlah_responden ?? 0} Responden</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => handleExport("excel", row.bulan)}
                          disabled={!row.bisa_export || loadingExcel !== null || loadingPdf !== null}
                          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                            row.bisa_export 
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100" 
                              : "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                          }`}
                          title="Download Excel"
                        >
                          {loadingExcel === row.bulan ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />} 
                          Excel
                        </button>
                        <button
                          onClick={() => handleExport("pdf", row.bulan)}
                          disabled={!row.bisa_export || loadingExcel !== null || loadingPdf !== null}
                          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                            row.bisa_export 
                              ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100" 
                              : "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                          }`}
                          title="Download PDF"
                        >
                          {loadingPdf === row.bulan ? <Loader2 size={16} className="animate-spin" /> : <FileIcon size={16} />} 
                          PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button onClick={() => setIsExportModalOpen(false)} className="px-6 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition-colors">
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}