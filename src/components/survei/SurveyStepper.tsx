"use client";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "@/lib/axios";
import { CheckCircle2, ChevronRight, ChevronLeft, Info } from "lucide-react";

const SCALE = [
  { v: 1, t: "Sangat Tidak Puas" }, { v: 2, t: "Tidak Puas" },
  { v: 3, t: "Kurang Puas" }, { v: 4, t: "Cukup Puas" },
  { v: 5, t: "Puas" }, { v: 6, t: "Sangat Puas" },
];

export default function SurveyStepper() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiData, setApiData] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    nama_pengisi: "", no_hp: "", jenis_kelamin: "", umur: "",
    pendidikan_terakhir: "", jenis_layanan_survei_id: "", saran: "",
    jawaban: {} as Record<string, number>,
  });

  useEffect(() => {
    api.get("/public/survei/form")
      .then((res) => res.data?.data ? setApiData(res.data.data) : toast.error("Survei sedang ditutup."))
      .catch(() => toast.error("Gagal memuat form survei."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleNext = () => {
    if (step === 1) {
      const { nama_pengisi, no_hp, jenis_kelamin, umur, pendidikan_terakhir, jenis_layanan_survei_id } = formData;
      if (!nama_pengisi || !no_hp || !jenis_kelamin || !umur || !pendidikan_terakhir || !jenis_layanan_survei_id) {
        return toast.error("Data belum lengkap. Mohon isi semua kolom bertanda *");
      }
      if (parseInt(umur) < 20 || parseInt(umur) > 65) return toast.error("Umur minimal 20 dan maksimal 65 tahun.");
      if (!/^[0-9+\-\s]{8,20}$/.test(no_hp)) return toast.error("Format nomor HP tidak valid.");
    }
    if (step === 2 && Object.keys(formData.jawaban).length < apiData.pertanyaan.length) {
      return toast.error("Masih ada pertanyaan yang belum dijawab.");
    }
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // PAYLOAD 100% SESUAI HALAMAN 6 PDF
      const payload = {
        jenis_layanan_survei_id: formData.jenis_layanan_survei_id,
        nama_pengisi: formData.nama_pengisi,
        no_hp: formData.no_hp,
        jenis_kelamin: formData.jenis_kelamin,
        umur: parseInt(formData.umur),
        pendidikan_terakhir: formData.pendidikan_terakhir,
        saran: formData.saran,
        jawaban: Object.entries(formData.jawaban).map(([id, nilai]) => ({
          pertanyaan_id: id,
          nilai: nilai,
        })),
      };
      
      await api.post("/public/survei/submit", payload);
      setStep(4);
    } catch (err: any) {
      if (err.response?.status === 422) {
        const errors = err.response.data.errors;
        const firstErr = Object.values(errors)[0] as string[];
        toast.error(firstErr[0] || "Validasi gagal.");
      } else if (err.response?.status === 429) {
        toast.error("Terlalu banyak percobaan. Tunggu 1 menit.");
      } else {
        toast.error("Gagal mengirim survei. Periksa koneksi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="text-center py-20 font-medium">Memuat form survei...</div>;
  if (!apiData) return <div className="text-center py-20 text-red-500 font-medium">Survei sedang tidak dibuka.</div>;

  const renderQuestions = (filterType: string, colorClass: string) => {
    const filtered = apiData.pertanyaan.filter((q: any) => q.dipakai_untuk.includes(filterType));
    return filtered.map((q: any, idx: number) => (
      <div key={q.id} className="border border-gray-200 rounded-xl p-5 bg-white mb-4 shadow-sm">
        <p className="mb-4 text-sm text-gray-800 leading-relaxed">
          <span className="font-bold text-gray-400 mr-2">{idx + 1}.</span> {q.teks_pertanyaan}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {SCALE.map((opt) => (
            <button key={opt.v} onClick={() => setFormData({ ...formData, jawaban: { ...formData.jawaban, [q.id]: opt.v } })}
              className={`flex flex-col items-center justify-center py-3 px-1 rounded-lg border transition-all ${formData.jawaban[q.id] === opt.v ? `${colorClass} text-white border-transparent shadow-md transform scale-105` : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
              <span className="text-xl font-bold">{opt.v}</span>
              <span className={`text-[10px] text-center leading-tight mt-1 ${formData.jawaban[q.id] === opt.v ? "text-white/90" : "text-gray-400"}`}>{opt.t}</span>
            </button>
          ))}
        </div>
      </div>
    ));
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 max-w-4xl mx-auto">
      {/* HEADER STEPPER */}
      <div className="mb-10 flex items-center justify-between relative max-w-xl mx-auto">
        <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-100 -z-10"></div>
        {["Data Diri", "Pertanyaan", "Konfirmasi"].map((label, i) => (
          <div key={i} className="flex flex-col items-center bg-white px-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${step >= i + 1 ? 'bg-[#0088cc] text-white shadow-lg shadow-blue-200' : 'bg-gray-100 text-gray-400'}`}>{i + 1}</div>
            <span className={`text-xs ${step >= i + 1 ? 'text-[#0088cc] font-bold' : 'text-gray-400'}`}>{label}</span>
          </div>
        ))}
      </div>

      {/* STEP 1: DATA DIRI */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Data Diri</h2>
            <p className="text-sm text-gray-500 mt-1">Lengkapi data diri Anda untuk keperluan analisis demografi responden.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Nama <span className="text-red-500">*</span></label>
            <input type="text" placeholder="Nama lengkap" className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-[#0088cc] outline-none" onChange={(e) => setFormData({...formData, nama_pengisi: e.target.value})} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">No. HP <span className="text-red-500">*</span></label>
              <input type="text" placeholder="08xxxxxxxxxx" className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-[#0088cc] outline-none" onChange={(e) => setFormData({...formData, no_hp: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Kelamin <span className="text-red-500">*</span></label>
              <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-[#0088cc] outline-none" onChange={(e) => setFormData({...formData, jenis_kelamin: e.target.value})}>
                <option value="">— Pilih —</option><option value="L">Laki-laki</option><option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Umur <span className="text-red-500">*</span></label>
              <input type="number" placeholder="Contoh: 35" className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-[#0088cc] outline-none" onChange={(e) => setFormData({...formData, umur: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Pendidikan Terakhir <span className="text-red-500">*</span></label>
              <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-[#0088cc] outline-none" onChange={(e) => setFormData({...formData, pendidikan_terakhir: e.target.value})}>
                <option value="">— Pilih —</option>
                {["SD", "SMP", "SMA/SMK", "D3", "S1", "S2", "S3"].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Layanan yang Anda Terima <span className="text-red-500">*</span></label>
            <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-[#0088cc] outline-none" onChange={(e) => setFormData({...formData, jenis_layanan_survei_id: e.target.value})}>
              <option value="">— Pilih jenis layanan —</option>
              {apiData.jenis_layanan.map((jl: any) => <option key={jl.id} value={jl.id}>{jl.nama_jenis}</option>)}
            </select>
          </div>
          <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm flex items-start gap-3 mt-6">
            <Info size={20} className="mt-0.5 shrink-0" /><p>Semua field bertanda <span className="text-red-500 font-bold">*</span> wajib diisi. Data Anda tidak akan ditampilkan ke publik.</p>
          </div>
          <div className="flex justify-end pt-6 border-t mt-8">
            <button onClick={handleNext} className="bg-[#0088cc] hover:bg-[#0077b3] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200">Lanjut <ChevronRight size={18} /></button>
          </div>
        </div>
      )}

      {/* STEP 2: PERTANYAAN */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Penilaian Layanan</h2>
            <p className="text-sm text-gray-500 mt-1">Berikan penilaian sesuai pengalaman Anda.</p>
          </div>
          <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm flex items-center gap-3 mb-6">
            <Info size={18} /> Beri penilaian skala 1 (Sangat Tidak Puas) hingga 6 (Sangat Puas).
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#0088cc] flex items-center gap-2"><div className="w-1.5 h-6 bg-[#0088cc] rounded-full"></div> Persepsi Kualitas Pelayanan</h3>
            {renderQuestions("IKM", "bg-[#0088cc]")}
          </div>
          <div className="space-y-4 pt-6 border-t border-dashed">
            <h3 className="text-lg font-bold text-emerald-600 flex items-center gap-2"><div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div> Persepsi Anti Korupsi</h3>
            {renderQuestions("IPAK", "bg-emerald-500")}
          </div>
          <div className="pt-4">
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Saran / Masukan (opsional)</label>
            <textarea className="w-full border border-gray-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-[#0088cc]" rows={3} placeholder="Sampaikan saran atau masukan Anda..." onChange={(e) => setFormData({...formData, saran: e.target.value})} />
          </div>
          <div className="flex justify-between pt-6 border-t mt-8">
            <button onClick={() => { setStep(1); window.scrollTo(0,0); }} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"><ChevronLeft size={18} /> Kembali</button>
            <button onClick={handleNext} className="bg-[#0088cc] hover:bg-[#0077b3] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200">Lanjut <ChevronRight size={18} /></button>
          </div>
        </div>
      )}

      {/* STEP 3: KONFIRMASI */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Konfirmasi</h2>
            <p className="text-sm text-gray-500 mt-1">Periksa kembali data dan jawaban Anda sebelum dikirim.</p>
          </div>
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-gray-50 p-4 border-b font-bold text-gray-700">Data Responden</div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              {Object.entries({ Nama: formData.nama_pengisi, "No. HP": formData.no_hp, "Jenis Kelamin": formData.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan', Umur: `${formData.umur} Tahun`, Pendidikan: formData.pendidikan_terakhir, Layanan: apiData.jenis_layanan.find((j:any) => j.id === formData.jenis_layanan_survei_id)?.nama_jenis }).map(([k, v]) => (
                <div key={k} className="flex flex-col border-b border-gray-100 pb-2 md:border-none md:pb-0"><span className="text-gray-500 text-xs mb-0.5">{k}</span><span className="font-semibold text-gray-900">{v}</span></div>
              ))}
            </div>
          </div>
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-gray-50 p-4 border-b font-bold text-gray-700">Ringkasan Jawaban</div>
            <div className="p-5 space-y-3">
              {apiData.pertanyaan.map((q: any, idx: number) => (
                <div key={q.id} className="flex justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0 items-start gap-4">
                  <span className="text-sm text-gray-700 leading-relaxed"><span className="font-bold text-gray-400 mr-1">{idx + 1}.</span> {q.teks_pertanyaan}</span>
                  <span className="font-bold text-[#0088cc] bg-blue-50 px-3 py-1 rounded-lg shrink-0">{formData.jawaban[q.id]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-between pt-6 border-t mt-8">
            <button onClick={() => { setStep(2); window.scrollTo(0,0); }} disabled={isSubmitting} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"><ChevronLeft size={18} /> Kembali</button>
            <button onClick={handleSubmit} disabled={isSubmitting} className="bg-[#0088cc] hover:bg-[#0077b3] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200 disabled:opacity-50">
              {isSubmitting ? "Mengirim..." : "Kirim Survei"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SUKSES */}
      {step === 4 && (
        <div className="text-center py-16 space-y-4 max-w-md mx-auto">
          <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"><CheckCircle2 size={50} /></div>
          <h2 className="text-2xl font-bold text-gray-800">Terima Kasih atas Partisipasi Anda</h2>
          <p className="text-gray-600 leading-relaxed">Jawaban Anda telah berhasil kami terima.</p>
          <div className="pt-8"><button onClick={() => window.location.href = '/'} className="bg-[#0088cc] hover:bg-[#0077b3] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-200">Kembali ke Beranda</button></div>
        </div>
      )}
    </div>
  );
}