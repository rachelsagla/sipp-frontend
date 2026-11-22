// src/components/admin/survei/TabHasil.tsx
"use client";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { FileText, Eye, Trash2, Calendar, Loader2, Download, FileSpreadsheet, FileIcon } from "lucide-react";
import toast from "react-hot-toast";
import { getExportPreview, exportSurveiExcel, exportSurveiPdf } from "@/lib/api/survey";

const COLORS = ["#1e3a8a", "#3b82f6", "#93c5fd", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const BULAN_LABEL = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

function formatBulan(bulan: string) {
  const [y, m] = (bulan || "").split("-");
  const idx = parseInt(m, 10) - 1;
  return `${BULAN_LABEL[idx] ?? "-"} ${y ?? ""}`;
}

export default function TabHasil({
  dataHasil, dataTren, dataResponden, selectedPeriode, setSelectedPeriode,
  periodeList, isSuperAdmin, onDetailClick, onSoftDeleteClick, onOpenTrash
}: any) {
  const [activeType, setActiveType] = useState<"IKM" | "IPKP" | "IPAK">("IKM");

  const [previewList, setPreviewList] = useState<any[]>([]);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [loadingExcel, setLoadingExcel] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState<string | null>(null);

  const displayData = dataResponden;

  const getMutu = (skor: number) => {
    if (skor >= 88.31) return { huruf: "A", warna: "bg-green-500" };
    if (skor >= 76.61) return { huruf: "B", warna: "bg-blue-500" };
    if (skor >= 65.00) return { huruf: "C", warna: "bg-yellow-500" };
    return { huruf: "D", warna: "bg-red-500" };
  };

  const chartTren = (dataTren?.labels || []).map((l: string, i: number) => {
    const typeKey = activeType.toLowerCase();
    let val = dataTren?.[typeKey]?.[i];
    if (typeof val === "object" && val !== null) val = val.skor || 0;
    return { name: l, Skor: parseFloat(val) || 0 };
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
      <div className="flex flex-col items-center w-full">
        <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>
        <div className="relative w-40 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.filter((d) => d.value > 0)} innerRadius={55} outerRadius={75} dataKey="value" stroke="none">
                {data.filter((d) => d.value > 0).map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-gray-900">{total}</span>
            <span className="text-[10px] text-gray-500 uppercase">Total</span>
          </div>
        </div>
        <div className="mt-5 text-xs w-full max-w-[220px] space-y-2">
          {data.map((d, i) => (
            <div key={i} className="flex items-center justify-between w-full gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.value > 0 ? COLORS[i % COLORS.length] : "#e5e7eb" }}></div>
                <span className="text-gray-600 truncate">{d.name}</span>
              </div>
              <span className="font-semibold text-gray-800 tabular-nums text-right">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative">
      {/* CARD FILTER + PANEL EXPORT */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <span className="text-sm font-semibold text-gray-600 whitespace-nowrap">Periode:</span>
            <select
              className="w-full sm:w-auto border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={selectedPeriode}
              onChange={(e) => setSelectedPeriode(e.target.value)}
            >
              {(periodeList || []).map((p: any) => (
                <option key={p.id} value={p.id}>{p.nama} ({p.status})</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => handleExport("excel")}
              disabled={loadingExcel !== null || loadingPdf !== null}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-100 transition-colors disabled:opacity-50"
            >
              {loadingExcel === "semua" ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
              Semua (Excel)
            </button>
            <button
              onClick={() => handleExport("pdf")}
              disabled={loadingExcel !== null || loadingPdf !== null}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-rose-50 text-rose-700 border border-rose-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-rose-100 transition-colors disabled:opacity-50"
            >
              {loadingPdf === "semua" ? <Loader2 size={16} className="animate-spin" /> : <FileIcon size={16} />}
              Semua (PDF)
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={18} className="text-blue-500" />
            <h4 className="text-sm font-bold text-gray-800">Preview Data per Bulan ({activeType})</h4>
            {loadingPreview && <Loader2 size={14} className="animate-spin text-gray-400 ml-1" />}
          </div>

          {loadingPreview ? (
            <div className="flex items-center gap-2 text-sm text-gray-500 py-2">
              <span>Mengecek ketersediaan data...</span>
            </div>
          ) : previewList.length === 0 ? (
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">Belum ada data responden untuk periode ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {previewList.map((row: any) => (
                <div
                  key={row.bulan}
                  className={`group relative flex flex-col p-3 rounded-xl border transition-all duration-200 ${
                    row.bisa_export
                      ? "border-gray-200 bg-white hover:border-blue-400 hover:shadow-md cursor-pointer"
                      : "border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{formatBulan(row.bulan)}</p>
                      <p className="text-[11px] font-medium text-gray-500">{row.jumlah_responden ?? 0} Responden</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-1.5 mt-auto pt-2 border-t border-gray-100">
                    <button
                      onClick={() => handleExport("excel", row.bulan)}
                      disabled={!row.bisa_export || loadingExcel !== null || loadingPdf !== null}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[11px] font-semibold transition-colors ${
                        row.bisa_export 
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" 
                          : "bg-gray-200 text-gray-400"
                      }`}
                      title="Download Excel"
                    >
                      {loadingExcel === row.bulan ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />} XLS
                    </button>
                    <button
                      onClick={() => handleExport("pdf", row.bulan)}
                      disabled={!row.bisa_export || loadingExcel !== null || loadingPdf !== null}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[11px] font-semibold transition-colors ${
                        row.bisa_export 
                          ? "bg-rose-50 text-rose-700 hover:bg-rose-100" 
                          : "bg-gray-200 text-gray-400"
                      }`}
                      title="Download PDF"
                    >
                      {loadingPdf === row.bulan ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />} PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CARD IKM/IPKP/IPAK */}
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
                  ? 'border-blue-600 ring-2 ring-blue-100 transform scale-[1.02]'
                  : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className={`font-bold uppercase text-lg ${isActive ? 'text-blue-700' : 'text-gray-500'}`}>{type}</h3>
                <div className={`w-8 h-8 text-white rounded-full flex items-center justify-center font-bold text-sm ${isActive ? 'bg-blue-600' : 'bg-green-500'}`}>
                  {dataHasil?.ringkasan?.[key]?.mutu?.huruf || "A"}
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className={`text-3xl font-extrabold ${isActive ? 'text-gray-900' : 'text-gray-600'}`}>
                  {dataHasil?.ringkasan?.[key]?.avg_skala_100 || "0.00"}
                </span>
                <span className="text-xs text-gray-500">skala 100</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* CHART TREN */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-800 text-lg mb-6">Perbandingan {activeType} Antar Triwulan</h3>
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
                  <td className="p-3 font-bold">{row.Skor}</td>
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

      {/* DEMOGRAFI */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-800 text-lg mb-6">Demografi Responden</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(() => {
            let L=0, P=0;
            let u2035=0, u3650=0, u5165=0;
            let sd=0, smp=0, sma=0, d3=0, s1=0, s2=0, s3=0;

            (dataResponden || []).forEach((r: any) => {
              if (r.jenis_kelamin === 'L') L++;
              else if (r.jenis_kelamin === 'P') P++;

              const umur = parseInt(r.umur);
              if (umur >= 20 && umur <= 35) u2035++;
              else if (umur >= 36 && umur <= 50) u3650++;
              else if (umur >= 51 && umur <= 65) u5165++;

              const pend = r.pendidikan || r.pendidikan_terakhir;
              if (pend === 'SD') sd++;
              else if (pend === 'SMP') smp++;
              else if (pend === 'SMA/SMK' || pend === 'SMA') sma++;
              else if (pend === 'D3' || pend === 'DIII') d3++;
              else if (pend === 'S1') s1++;
              else if (pend === 'S2') s2++;
              else if (pend === 'S3') s3++;
            });

            return (
              <>
                {renderDonut([{ name: "Laki-laki", value: L }, { name: "Perempuan", value: P }], "Jenis Kelamin")}
                {renderDonut([{ name: "20-35 Thn", value: u2035 }, { name: "36-50 Thn", value: u3650 }, { name: "51-65 Thn", value: u5165 }], "Kelompok Umur")}
                {renderDonut([{ name: "SD", value: sd }, { name: "SMP", value: smp }, { name: "SMA", value: sma }, { name: "DIII", value: d3 }, { name: "S1", value: s1 }, { name: "S2", value: s2 }, { name: "S3", value: s3 }], "Pendidikan")}
              </>
            );
          })()}
        </div>
      </div>

      {/* NILAI PER PERTANYAAN */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-800 text-lg mb-6">Nilai per Pertanyaan {activeType}</h3>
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
                    <span className="text-green-600 font-bold bg-green-50 px-2.5 py-1 rounded-md">
                      {Number(skor).toFixed(2)} <span className="text-[10px] text-green-500 font-normal">/ {maxSkala}</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: `${persentase}%` }}></div>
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

      {/* DAFTAR RESPONDEN */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b pb-4">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">Daftar Responden</h3>
            <p className="text-xs text-gray-500">Data responden yang masih aktif.</p>
          </div>
          
          {isSuperAdmin && onOpenTrash && (
            <button
              onClick={onOpenTrash}
              className="flex items-center gap-2 text-sm font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-4 py-2 rounded-lg hover:bg-orange-100 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Tempat Sampah
            </button>
          )}
        </div>

        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-gray-50 text-gray-600"><tr><th className="p-3 border-b border-gray-200">Nama</th><th className="p-3 border-b border-gray-200">JK</th><th className="p-3 border-b border-gray-200">Umur</th><th className="p-3 border-b border-gray-200">Pendidikan</th><th className="p-3 border-b border-gray-200">Layanan</th><th className="p-3 border-b border-gray-200">Waktu Submit</th><th className="p-3 border-b border-gray-200 text-center">Aksi</th></tr></thead>
          <tbody>
            {displayData.length === 0 ? (
              <tr><td colSpan={7} className="text-center p-6 text-gray-500">Belum ada responden aktif.</td></tr>
            ) : (
              displayData.map((r: any) => (
                <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-3 font-medium">{r.nama || r.nama_pengisi}</td>
                  <td className="p-3">{r.jenis_kelamin}</td><td className="p-3">{r.umur}</td><td className="p-3">{r.pendidikan || r.pendidikan_terakhir}</td><td className="p-3">{r.jenis_layanan}</td><td className="p-3 text-gray-500">{r.submitted_at}</td>
                  <td className="p-3 text-center flex items-center justify-center gap-2">
                    <button onClick={() => onDetailClick(r.id)} className="text-blue-500 hover:text-blue-700 bg-blue-50 p-1.5 rounded-md transition-colors" title="Lihat Detail"><Eye size={16} /></button>
                    {isSuperAdmin && (<button onClick={() => onSoftDeleteClick(r.id, r.nama || r.nama_pengisi)} className="text-orange-500 hover:text-orange-700 bg-orange-50 p-1.5 rounded-md transition-colors" title="Hapus Responden"><Trash2 size={16} /></button>)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}