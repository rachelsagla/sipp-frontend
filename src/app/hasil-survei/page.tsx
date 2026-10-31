"use client";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie, LineChart, Line, Legend } from "recharts";
import { TrendingUp, Users } from "lucide-react";
import api from "@/lib/axios";
import Link from "next/link";
import toast from "react-hot-toast";

const COLORS = ["#1e3a8a", "#93c5fd", "#60a5fa", "#3b82f6"];

export default function HasilSurveiPage() {
  const [data, setData] = useState<any>(null);
  const [periodeList, setPeriodeList] = useState<any[]>([]);
  const [allTrenData, setAllTrenData] = useState<any[]>([]); // Untuk Grafik Batang
  const [selectedPeriode, setSelectedPeriode] = useState("");
  const [loading, setLoading] = useState(true);

  // 1. Ambil semua periode yang punya responden
  useEffect(() => {
    api.get("/public/survei/periode-tersedia")
      .then(res => {
        const list = res.data?.data || [];
        setPeriodeList(list);
        if (list.length > 0 && !selectedPeriode) {
          setSelectedPeriode(list.find((p: any) => p.is_aktif)?.id || list[0].id);
        }

        // LOOPING: Ambil nilai IKM untuk setiap periode agar grafik batang penuh
        Promise.all(list.map((p: any) => api.get(`/public/survei/hasil-publik?periode_id=${p.id}`)))
          .then(results => {
            const tren = results.map((r, i) => ({
              name: list[i].nama,
              IKM: Number(r.data?.data?.ikm?.avg_skala_100) || 0,
              Responden: r.data?.data?.total_responden || 0,
              Skala4: Number(r.data?.data?.ikm?.avg_skala_4) || 0,
              Mutu: r.data?.data?.ikm?.mutu?.huruf || "-"
            }));
            setAllTrenData(tren);
          }).catch(console.error);
      })
      .catch(console.error);
  }, []);

  // 2. Ambil detail data untuk periode yang dipilih
  useEffect(() => {
    if (!selectedPeriode) return;
    setLoading(true);
    api.get(`/public/survei/hasil-publik?periode_id=${selectedPeriode}`)
      .then((res) => {
        if (res.data?.data) {
          setData(res.data.data);
        } else {
          setData(null);
        }
      })
      .catch(() => {
        setData(null);
        toast.error("Belum ada data untuk periode ini.");
      })
      .finally(() => setLoading(false));
  }, [selectedPeriode]);

  if (loading && !data) return <div className="text-center py-20 font-medium">Memuat hasil survei...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Hasil Survei Kepuasan Pelayanan</h1>
          <p className="text-gray-500">Grafik hasil survei kepuasan masyarakat terhadap pelayanan BKPSDM Kabupaten Buleleng.</p>
        </div>

        {/* Filter Periode */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <span className="text-sm font-semibold">Periode:</span>
          <select 
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
            value={selectedPeriode}
            onChange={(e) => setSelectedPeriode(e.target.value)}
          >
            {periodeList.map((p: any) => (
              <option key={p.id} value={p.id}>{p.nama} {p.is_aktif ? "(Aktif)" : ""}</option>
            ))}
          </select>
          {periodeList.find(p => p.id === selectedPeriode)?.is_aktif && (
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Sedang Berjalan</span>
          )}
        </div>

        {data ? (
          <>
            {/* 3 Kartu Indeks */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {["ikm", "ipkp", "ipak"].map((key) => {
                const item = data[key];
                return (
                  <div key={key} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-blue-700 font-bold uppercase text-lg">{key}</h3>
                        <p className="text-xs text-gray-500">
                          {key === 'ikm' ? 'Indeks Kepuasan Masyarakat' : key === 'ipkp' ? 'Indeks Persepsi Kualitas Pelayanan' : 'Indeks Persepsi Anti Korupsi'}
                        </p>
                      </div>
                      <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {item?.mutu?.huruf || "-"}
                      </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-gray-900">{item?.avg_skala_100 || "0.00"}</span>
                      <span className="text-xs text-gray-500">skala 100</span>
                    </div>
                    <div className="mt-2 text-xs text-gray-400">
                      Skala 4: {item?.avg_skala_4 || "-"} · {data.total_responden || 0} responden
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grafik Batang: Perbandingan IKM */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800 text-lg">Perbandingan IKM Antar Triwulan</h3>
                <span className="text-xs text-gray-400">Semua periode ({allTrenData.length})</span>
              </div>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={allTrenData} barSize={60}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="IKM" radius={[4, 4, 0, 0]}>
                      {allTrenData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={index === allTrenData.length - 1 ? "#1e3a8a" : "#93c5fd"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3 border-b border-gray-200">Periode</th>
                    <th className="p-3 border-b border-gray-200">Responden</th>
                    <th className="p-3 border-b border-gray-200">Skala 4</th>
                    <th className="p-3 border-b border-gray-200">Skala 100</th>
                    <th className="p-3 border-b border-gray-200">Mutu</th>
                  </tr>
                </thead>
                <tbody>
                  {allTrenData.map((row, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="p-3 font-medium">{row.name}</td>
                      <td className="p-3">{row.Responden}</td>
                      <td className="p-3">{row.Skala4}</td>
                      <td className="p-3 font-bold">{row.IKM}</td>
                      <td className="p-3">
                        <span className="bg-green-500 text-white text-xs font-bold w-6 h-6 inline-flex items-center justify-center rounded-full">
                          {row.Mutu}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grafik Garis: Tren IKM, IPKP, IPAK */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                  <TrendingUp size={20} className="text-blue-600" /> Tren IKM, IPKP, IPAK
                </h3>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={allTrenData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="IKM" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="IPKP" stroke="#60a5fa" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="IPAK" stroke="#93c5fd" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white p-10 rounded-xl border text-center text-gray-500">
            Belum ada data untuk periode yang dipilih.
          </div>
        )}

        <div className="flex justify-center pt-6 pb-12">
          <Link href="/survei" className="bg-[#0088cc] hover:bg-[#0077b3] text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md">
            Isi Survei Kepuasan
          </Link>
        </div>

      </div>
    </div>
  );
}