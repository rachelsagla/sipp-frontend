"use client";
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import api from "@/lib/axios";
import {
  CheckCircle2, ChevronRight, ChevronLeft, Info, Target, Clock,
  ShieldCheck, ArrowRight, CalendarX, Timer, AlertCircle,
} from "lucide-react";

const SCALE = [
  { v: 1, t: "Sangat Tidak Puas" }, { v: 2, t: "Tidak Puas" },
  { v: 3, t: "Kurang Puas" }, { v: 4, t: "Cukup Puas" },
  { v: 5, t: "Puas" }, { v: 6, t: "Sangat Puas" },
];

const MIN_FILL_SECONDS = 30;

export default function SurveiPublikPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<any>(null);

  const [form, setForm] = useState({
    nama_pengisi: "", no_hp: "", jenis_kelamin: "", umur: "",
    pendidikan_terakhir: "", jenis_layanan_survei_id: "", saran: "",
    jawaban: {} as Record<string, number>,
  });

  // State untuk menampung pesan error per-field (Inline Error)
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [honeypot, setHoneypot] = useState("");
  const startTime = useRef<number>(0);

  useEffect(() => {
    api.get("/public/survei/form")
      .then((res) => {
        if (res.data?.data) {
          setData(res.data.data);
          startTime.current = Date.now();
        } else {
          toast.error("Survei tutup.", { id: "survei-tutup" });
        }
      })
      .catch((err) => {
        if (err?.response?.status === 429) {
          toast.error("Terlalu banyak percobaan. Mohon tunggu 1 menit.", { id: "rate-limit", duration: 6000 });
        } else {
          toast.error("Gagal memuat form.", { id: "gagal-survei" });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // Fungsi Validasi Khusus Step 1
  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};

    // Validasi Nama (Hanya huruf, spasi, dan tanda baca umum)
    if (!form.nama_pengisi.trim()) {
      newErrors.nama_pengisi = "Nama wajib diisi.";
    } else if (!/^[a-zA-Z\s.,'-]+$/.test(form.nama_pengisi)) {
      newErrors.nama_pengisi = "Nama hanya boleh berisi huruf dan spasi.";
    }

    // Validasi No HP (Wajib angka, diawali 08, 10-14 digit)
    // Menghapus spasi/strip sebelum validasi regex
    const cleanHp = form.no_hp.replace(/[\s-]/g, '');
    if (!form.no_hp.trim()) {
      newErrors.no_hp = "No. HP wajib diisi.";
    } else if (!/^08[0-9]{8,12}$/.test(cleanHp)) {
      newErrors.no_hp = "Format No. HP tidak valid. Harus diawali 08 dan terdiri dari 10-14 angka.";
    }

    // Validasi Umur
    if (!form.umur) {
      newErrors.umur = "Umur wajib diisi.";
    } else if (+form.umur < 20 || +form.umur > 65) {
      newErrors.umur = "Umur harus antara 20 - 65 tahun.";
    }

    // Validasi Dropdown
    if (!form.jenis_kelamin) newErrors.jenis_kelamin = "Pilih jenis kelamin.";
    if (!form.pendidikan_terakhir) newErrors.pendidikan_terakhir = "Pilih pendidikan terakhir.";
    if (!form.jenis_layanan_survei_id) newErrors.jenis_layanan_survei_id = "Pilih jenis layanan.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    // Jalankan validasi khusus step 1
    if (step === 1) {
      if (!validateStep1()) {
        toast.error("Mohon periksa kembali data diri Anda.", { id: "error-step1" });
        return;
      }
    }
    
    if (step === 2 && Object.keys(form.jawaban).length < data.pertanyaan.length) {
      return toast.error("Masih ada pertanyaan yang belum dijawab.", { id: "error-step2" });
    }
    
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async () => {
    const elapsedSec = Math.floor((Date.now() - startTime.current) / 1000);
    if (elapsedSec < MIN_FILL_SECONDS) {
      const sisa = MIN_FILL_SECONDS - elapsedSec;
      toast.error(`Mohon isi survei dengan teliti. Silakan tunggu ${sisa} detik lagi sebelum mengirim.`, { duration: 5000 });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        umur: parseInt(form.umur),
        no_hp: form.no_hp.replace(/[\s-]/g, ''), // Bersihkan spasi di No HP
        jawaban: Object.entries(form.jawaban).map(([id, nilai]) => ({ pertanyaan_id: id, nilai })),
        website: honeypot,
        form_loaded_at: startTime.current,
      };
      await api.post("/public/survei/submit", payload);
      setStep(4);
    } catch (err: any) {
      if (err?.response?.status === 429) {
        toast.error("Terlalu banyak percobaan. Mohon tunggu 1 menit sebelum mencoba lagi.", { duration: 6000 });
        return;
      }
      let errorMsg = "Gagal mengirim survei.";
      if (err.response?.data?.errors) {
        const firstErrorKey = Object.keys(err.response.data.errors)[0];
        errorMsg = err.response.data.errors[firstErrorKey][0];
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }
      toast.error(errorMsg, { duration: 6000 });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 font-medium">Memuat data...</div>;

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl animate-fadeIn">
        <div className="bg-white p-12 md:p-20 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] border border-gray-100 w-full flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <CalendarX size={48} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Survei Belum Dibuka</h2>
          <p className="text-gray-500 leading-relaxed text-base max-w-xl mb-8">
            Mohon maaf, saat ini belum ada periode survei yang aktif. Silakan kembali lagi nanti atau hubungi admin untuk informasi lebih lanjut.
          </p>
          <button onClick={() => window.location.href = "/"} className="px-8 py-3 bg-[#1d4ed8] text-white rounded-xl text-sm font-semibold hover:bg-[#1e40af] transition-colors shadow-sm">
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const renderQ = (type: string, color: string) => data.pertanyaan.filter((q: any) => q.dipakai_untuk.includes(type)).map((q: any, i: number) => (
    <div key={q.id} className="border border-gray-200 rounded-xl p-6 bg-white mb-5 shadow-sm">
      <div className="flex items-start gap-3 mb-5">
        <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 transition-colors ${
          form.jawaban[q.id] !== undefined ? `${color} text-white shadow-sm` : "bg-gray-100 text-gray-500"
        }`}>
          {i + 1}
        </span>
        <p className="text-sm md:text-base text-gray-800 leading-relaxed font-medium mt-0.5">
          {q.teks_pertanyaan}
        </p>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">
        {SCALE.map((opt) => (
          <button
            type="button"
            key={opt.v}
            onClick={() => setForm({ ...form, jawaban: { ...form.jawaban, [q.id]: opt.v } })}
            className={`flex flex-col items-center justify-center py-3 px-1 rounded-lg border-2 transition-all duration-200 ${
              form.jawaban[q.id] === opt.v
                ? `${color} text-white border-transparent shadow-lg transform scale-105`
                : "bg-white border-gray-100 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <span className={`text-xl font-bold ${form.jawaban[q.id] === opt.v ? "text-white" : "text-gray-800"}`}>
              {opt.v}
            </span>
            <span className={`text-[10px] md:text-[11px] text-center leading-tight mt-1 ${form.jawaban[q.id] === opt.v ? "text-white/90 font-medium" : "text-gray-400"}`}>
              {opt.t}
            </span>
          </button>
        ))}
      </div>
    </div>
  ));

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div style={{ position: "absolute", left: "-9999px", opacity: 0 }} aria-hidden="true">
        <label>Jangan diisi kolom ini</label>
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {step === 0 && (
        <div className="animate-fadeIn">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">Survei Kepuasan dan Persepsi Pelayanan BKPSDM</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">Partisipasi Bapak/Ibu sangat berarti dalam membantu kami meningkatkan kualitas pelayanan BKPSDM.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                <Target size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">Tujuan Survei</h3>
                <p className="text-sm text-gray-500 leading-relaxed">Mengukur tingkat kepuasan masyarakat terhadap kualitas pelayanan serta persepsi integritas pelayanan di lingkungan BKPSDM.</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm">
              <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-lg flex items-center justify-center shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">Estimasi Waktu</h3>
                <p className="text-sm text-gray-500 leading-relaxed">Waktu pengisian survei sekitar 3–5 menit. Jawaban Anda akan disimpan secara otomatis jika koneksi terputus.</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm mb-5">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Kerahasiaan Data</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Data responden bersifat rahasia dan hanya digunakan untuk kepentingan evaluasi serta pengambilan kebijakan pelayanan (sistem akan menampilkan data secara agregat).</p>
            </div>
          </div>
{/* 
          <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm mb-10">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center shrink-0">
              <Timer size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Waktu Pengisian Minimal</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Untuk menjaga kualitas data, survei tidak dapat dikirim kurang dari <span className="font-bold text-purple-700">{MIN_FILL_SECONDS} detik</span> setelah halaman dibuka. Mohon isi dengan teliti.
              </p>
            </div>
          </div> */}

          <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between shadow-sm gap-4">
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Mulai survei</h3>
              <p className="text-sm text-gray-500">Dengan melanjutkan, Anda menyetujui kebijakan privasi kami.</p>
            </div>
            <button type="button" onClick={() => setStep(1)} className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 w-full sm:w-auto justify-center transition-all shadow-md">
              Mulai Survei <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {step > 0 && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 animate-fadeIn">

          {step < 4 && (
            <div className="mb-10 flex items-center justify-between relative max-w-lg mx-auto">
              <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-100 -z-10"></div>
              {["Data Diri", "Pertanyaan", "Konfirmasi"].map((l, i) => (
                <div key={i} className="flex flex-col items-center bg-white px-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${step >= i + 1 ? 'bg-blue-700 text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}>{i + 1}</div>
                  <span className={`text-xs font-semibold ${step >= i + 1 ? 'text-blue-700' : 'text-gray-400'}`}>{l}</span>
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800">Data Diri</h2>
                <p className="text-sm text-gray-500 mt-1">Lengkapi data diri Anda untuk keperluan analisis demografi.</p>
              </div>

              {/*  Nama Input dengan Validasi Inline */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Nama <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="Nama lengkap (hanya huruf)"
                  value={form.nama_pengisi}
                  className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition ${
                    errors.nama_pengisi ? "border-red-500 bg-red-50" : "border-gray-300"
                  }`}
                  onChange={(e) => {
                    setForm({...form, nama_pengisi: e.target.value});
                    if (errors.nama_pengisi) setErrors({...errors, nama_pengisi: ""}); // Hapus error saat ngetik
                  }}
                />
                {errors.nama_pengisi && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.nama_pengisi}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 🆕 HP Input dengan Validasi Inline */}
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">No. HP <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder="08xxxxxxxxxx"
                    value={form.no_hp}
                    className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition ${
                      errors.no_hp ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                    onChange={(e) => {
                      // Hanya izinkan angka, spasi, dan strip
                      const val = e.target.value.replace(/[^0-9\s-]/g, '');
                      setForm({...form, no_hp: val});
                      if (errors.no_hp) setErrors({...errors, no_hp: ""});
                    }}
                  />
                  {errors.no_hp && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.no_hp}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Kelamin <span className="text-red-500">*</span></label>
                  <select
                    value={form.jenis_kelamin}
                    className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition ${
                      errors.jenis_kelamin ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                    onChange={(e) => {
                      setForm({...form, jenis_kelamin: e.target.value});
                      if (errors.jenis_kelamin) setErrors({...errors, jenis_kelamin: ""});
                    }}
                  >
                    <option value="">— Pilih —</option>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                  {errors.jenis_kelamin && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.jenis_kelamin}</p>}
                </div>

                {/* Umur Input dengan Validasi Inline */}
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Umur <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    placeholder="Contoh: 35"
                    value={form.umur}
                    className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition ${
                      errors.umur ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                    onChange={(e) => {
                      setForm({...form, umur: e.target.value});
                      if (errors.umur) setErrors({...errors, umur: ""});
                    }}
                  />
                  {errors.umur && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.umur}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Pendidikan Terakhir <span className="text-red-500">*</span></label>
                  <select
                    value={form.pendidikan_terakhir}
                    className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition ${
                      errors.pendidikan_terakhir ? "border-red-500 bg-red-50" : "border-gray-300"
                    }`}
                    onChange={(e) => {
                      setForm({...form, pendidikan_terakhir: e.target.value});
                      if (errors.pendidikan_terakhir) setErrors({...errors, pendidikan_terakhir: ""});
                    }}
                  >
                    <option value="">— Pilih —</option>
                    {["SD", "SMP", "SMA/SMK", "D3", "S1", "S2", "S3"].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  {errors.pendidikan_terakhir && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.pendidikan_terakhir}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Layanan yang Anda Terima <span className="text-red-500">*</span></label>
                <select
                  value={form.jenis_layanan_survei_id}
                  className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition ${
                    errors.jenis_layanan_survei_id ? "border-red-500 bg-red-50" : "border-gray-300"
                  }`}
                  onChange={(e) => {
                    setForm({...form, jenis_layanan_survei_id: e.target.value});
                    if (errors.jenis_layanan_survei_id) setErrors({...errors, jenis_layanan_survei_id: ""});
                  }}
                >
                  <option value="">— Pilih jenis layanan —</option>
                  {(data.jenis_layanan || []).map((jl: any) => <option key={jl.id} value={jl.id}>{jl.nama_jenis}</option>)}
                </select>
                {errors.jenis_layanan_survei_id && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.jenis_layanan_survei_id}</p>}
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Info size={14}/> Anda dapat mengisi survei lebih dari satu kali untuk jenis layanan yang berbeda.</p>
              </div>

              <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm flex gap-3 mt-6">
                <Info size={20} className="shrink-0" />
                <p>Semua field bertanda <span className="text-red-500 font-bold">*</span> wajib diisi. Data Anda tidak akan ditampilkan ke publik.</p>
              </div>

              <div className="flex justify-end pt-6 border-t mt-8">
                <button type="button" onClick={handleNext} className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md">
                  Lanjut <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800">Penilaian Layanan</h2>
                <p className="text-sm text-gray-500 mt-1">Berikan penilaian sesuai pengalaman Anda terhadap layanan BKPSDM.</p>
              </div>

              <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm flex items-center gap-3 mb-6 font-medium border border-blue-100">
                <Info size={18} /> Beri penilaian skala 1 (Sangat Tidak Puas) hingga 6 (Sangat Puas).
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-blue-700 flex items-center gap-2 pb-2">
                  <div className="w-1.5 h-6 bg-blue-700 rounded-full"></div> Persepsi Kualitas (IKM/IPKP)
                </h3>
                {renderQ("IKM", "bg-blue-700")}
              </div>

              <div className="space-y-4 pt-8 border-t-2 border-dashed border-gray-200">
                <h3 className="text-lg font-bold text-emerald-600 flex items-center gap-2 pb-2">
                  <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div> Anti Korupsi (IPAK)
                </h3>
                {renderQ("IPAK", "bg-emerald-600")}
              </div>

              <div className="pt-4">
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Saran / Masukan (Opsional)</label>
                <textarea
                  value={form.saran}
                  className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Sampaikan saran atau masukan Anda..."
                  onChange={(e) => setForm({...form, saran: e.target.value})}
                />
              </div>

              <div className="flex justify-between pt-6 border-t mt-8">
                <button type="button" onClick={() => setStep(1)} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all">
                  <ChevronLeft size={18} /> Kembali
                </button>
                <button type="button" onClick={handleNext} className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md">
                  Lanjut <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800">Konfirmasi</h2>
                <p className="text-sm text-gray-500 mt-1">Periksa kembali data dan jawaban Anda sebelum dikirim.</p>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 p-4 border-b font-bold text-gray-700">Data Responden</div>
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                  {Object.entries({ Nama: form.nama_pengisi, "No. HP": form.no_hp, "Jenis Kelamin": form.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan', Umur: `${form.umur} Tahun`, Pendidikan: form.pendidikan_terakhir, Layanan: data.jenis_layanan.find((j:any) => j.id === form.jenis_layanan_survei_id)?.nama_jenis }).map(([k, v]) => (
                    <div key={k} className="flex flex-col border-b border-gray-100 pb-2 md:border-none md:pb-0">
                      <span className="text-gray-500 text-xs mb-0.5">{k}</span>
                      <span className="font-semibold text-gray-900">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 p-4 border-b font-bold text-gray-700">Ringkasan Jawaban</div>
                <div className="p-5 space-y-3">
                  {data.pertanyaan.map((q: any, idx: number) => (
                    <div key={q.id} className="flex justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0 items-start gap-4">
                      <span className="text-sm text-gray-700 leading-relaxed"><span className="font-bold text-gray-400 mr-1">{idx + 1}.</span> {q.teks_pertanyaan}</span>
                      <span className="font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-lg shrink-0">{form.jawaban[q.id]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t mt-8">
                <button type="button" onClick={() => setStep(2)} disabled={submitting} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all">
                  <ChevronLeft size={18} /> Kembali
                </button>
                <button type="button" onClick={handleSubmit} disabled={submitting} className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md disabled:opacity-50">
                  {submitting ? "Mengirim..." : "Kirim Survei"}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-16 space-y-4 max-w-md mx-auto animate-fadeIn">
              <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CheckCircle2 size={50} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Terima Kasih atas Partisipasi Anda</h2>
              <p className="text-gray-600 leading-relaxed">Jawaban Anda telah berhasil kami terima. Masukan Anda sangat berarti untuk peningkatan kualitas pelayanan BKPSDM Kabupaten Buleleng.</p>
              <div className="pt-8">
                <button type="button" onClick={() => window.location.href = '/'} className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-md">
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}