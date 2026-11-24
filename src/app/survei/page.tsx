// src/app/survei/page.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import { showToast } from "@/lib/toast";
import api from "@/lib/axios";
import {
  CheckCircle2, ChevronRight, ChevronLeft, Info, Target, Clock,
  ShieldCheck, ArrowRight, CalendarX, AlertCircle,
} from "lucide-react";

const SCALE = [
  { v: 1, t: "Sangat Tidak Puas" }, { v: 2, t: "Tidak Puas" },
  { v: 3, t: "Kurang Puas" }, { v: 4, t: "Cukup Puas" },
  { v: 5, t: "Puas" }, { v: 6, t: "Sangat Puas" },
];

const PEKERJAAN_OPTIONS = [
  "ASN", "Swasta", "Pelajar/Mahasiswa", "Pensiun", "TNI", 
  "Wirausaha", "Petani/Nelayan", "Lainnya", "POLRI", 
  "Ibu Rumah Tangga", "Pekerja Lepas/Freelance"
];

const DISABILITAS_OPTIONS = ["Fisik", "Intelektual", "Mental", "Sensorik"];
const MIN_FILL_SECONDS = 30;

export default function SurveiPublikPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<any>(null);

  const [form, setForm] = useState({
    nama_pengisi: "", no_hp: "", jenis_kelamin: "", umur: "",
    pendidikan_terakhir: "", jenis_layanan_survei_id: "", 
    tanggal_menerima_layanan: "", pekerjaan: "", 
    is_disabilitas: "", jenis_disabilitas: "",
    saran: "", jawaban: {} as Record<string, number>,
  });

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
          showToast.warning({ message: "Survei tutup." });
        }
      })
      .catch((err) => {
        if (err?.response?.status === 429) {
          showToast.error({ message: "Terlalu banyak percobaan. Mohon tunggu 1 menit." });
        } else {
          showToast.error({ message: "Gagal memuat form." });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};

    if (!form.nama_pengisi.trim()) {
      newErrors.nama_pengisi = "Nama wajib diisi.";
    } else if (!/^[a-zA-Z\s.,'-]+$/.test(form.nama_pengisi)) {
      newErrors.nama_pengisi = "Nama hanya boleh berisi huruf dan spasi.";
    }

    const cleanHp = form.no_hp.replace(/[\s-]/g, '');
    if (!form.no_hp.trim()) {
      newErrors.no_hp = "No. HP wajib diisi.";
    } else if (!/^08[0-9]{8,12}$/.test(cleanHp)) {
      newErrors.no_hp = "Format No. HP tidak valid. Harus diawali 08 dan terdiri dari 10-14 angka.";
    }

    if (!form.umur) {
      newErrors.umur = "Umur wajib diisi.";
    } else if (+form.umur < 20 || +form.umur > 65) {
      newErrors.umur = "Umur harus antara 20 - 65 tahun.";
    }

    if (!form.jenis_kelamin) newErrors.jenis_kelamin = "Pilih jenis kelamin.";
    if (!form.pendidikan_terakhir) newErrors.pendidikan_terakhir = "Pilih pendidikan terakhir.";
    if (!form.jenis_layanan_survei_id) newErrors.jenis_layanan_survei_id = "Pilih jenis layanan.";
    
    if (!form.tanggal_menerima_layanan) {
      newErrors.tanggal_menerima_layanan = "Tanggal wajib diisi.";
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (form.tanggal_menerima_layanan > today) {
        newErrors.tanggal_menerima_layanan = "Tanggal tidak boleh melebihi hari ini.";
      }
    }
    
    if (!form.pekerjaan) newErrors.pekerjaan = "Pilih pekerjaan.";
    
    if (form.is_disabilitas === "") {
      newErrors.is_disabilitas = "Pilih status disabilitas.";
    } else if (form.is_disabilitas === "true" && !form.jenis_disabilitas) {
      newErrors.jenis_disabilitas = "Pilih jenis disabilitas.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      if (!validateStep1()) {
        showToast.error({ message: "Mohon periksa kembali data diri Anda." });
        return;
      }
    }
    
    if (step === 2 && Object.keys(form.jawaban).length < data.pertanyaan.length) {
      return showToast.warning({ message: "Masih ada pertanyaan yang belum dijawab." });
    }
    
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async () => {
    const elapsedSec = Math.floor((Date.now() - startTime.current) / 1000);
    if (elapsedSec < MIN_FILL_SECONDS) {
      const sisa = MIN_FILL_SECONDS - elapsedSec;
      showToast.warning({ message: `Mohon isi survei dengan teliti. Silakan tunggu ${sisa} detik lagi sebelum mengirim.` });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        umur: parseInt(form.umur),
        no_hp: form.no_hp.replace(/[\s-]/g, ''),
        is_disabilitas: form.is_disabilitas === "true",
        jenis_disabilitas: form.is_disabilitas === "true" ? form.jenis_disabilitas : null,
        jawaban: Object.entries(form.jawaban).map(([id, nilai]) => ({ 
          pertanyaan_id: id,
          nilai 
        })),
        website: honeypot,
        form_loaded_at: startTime.current || Date.now(),
      };
      
      await api.post("/public/survei/submit", payload);
      setStep(4);
    } catch (err: any) {
      if (err?.response?.status === 429) {
        showToast.error({ message: "Terlalu banyak percobaan. Mohon tunggu 1 menit sebelum mencoba lagi." });
        return;
      }

      if (err.response?.status === 422 && err.response.data?.errors) {
        const backendErrors = err.response.data.errors;
        const newErrors: Record<string, string> = {};
        
        Object.keys(backendErrors).forEach((key) => {
          newErrors[key] = backendErrors[key][0];
        });
        
        setErrors((prev) => ({ ...prev, ...newErrors }));
        
        const firstErrorKey = Object.keys(backendErrors)[0];
        showToast.error({ message: backendErrors[firstErrorKey][0] });
        return;
      }

      let errorMsg = "Gagal mengirim survei.";
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }
      showToast.error({ message: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 font-medium">Memuat data...</div>;

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl animate-fadeIn">
        <div className="bg-white p-12 md:p-20 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.1)] border border-gray-100 w-full flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-danger-50 text-danger-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <CalendarX size={48} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Survei Belum Dibuka</h2>
          <p className="text-gray-500 leading-relaxed text-base max-w-xl mb-8">
            Mohon maaf, saat ini belum ada periode survei yang aktif. Silakan kembali lagi nanti atau hubungi admin untuk informasi lebih lanjut.
          </p>
          <button onClick={() => window.location.href = "/"} className="px-8 py-3 bg-primary-700 text-white rounded-xl text-sm font-semibold hover:bg-primary-800 transition-colors shadow-sm">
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
        <input type="text" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
      </div>

      {step === 0 && (
        <div className="animate-fadeIn">
          <div className="text-center mb-10">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 leading-tight">Survei Kepuasan dan Persepsi Pelayanan BKPSDM</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">Partisipasi Bapak/Ibu sangat berarti dalam membantu kami meningkatkan kualitas pelayanan BKPSDM.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm">
              <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center shrink-0">
                <Target size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">Tujuan Survei</h3>
                <p className="text-sm text-gray-500 leading-relaxed">Mengukur tingkat kepuasan masyarakat terhadap kualitas pelayanan serta persepsi integritas pelayanan di lingkungan BKPSDM.</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm">
              <div className="w-12 h-12 bg-warning-50 text-warning-500 rounded-lg flex items-center justify-center shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">Estimasi Waktu</h3>
                <p className="text-sm text-gray-500 leading-relaxed">Waktu pengisian survei sekitar 3–5 menit. Jawaban Anda akan disimpan secara otomatis jika koneksi terputus.</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 flex gap-4 shadow-sm mb-5">
            <div className="w-12 h-12 bg-success-50 text-success-600 rounded-lg flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Kerahasiaan Data</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Data responden bersifat rahasia dan hanya digunakan untuk kepentingan evaluasi serta pengambilan kebijakan pelayanan (sistem akan menampilkan data secara agregat).</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between shadow-sm gap-4">
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Mulai survei</h3>
              <p className="text-sm text-gray-500">Dengan melanjutkan, Anda menyetujui kebijakan privasi kami.</p>
            </div>
            <button type="button" onClick={() => setStep(1)} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 w-full sm:w-auto justify-center transition-all shadow-md">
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
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${step >= i + 1 ? 'bg-primary-700 text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}>{i + 1}</div>
                  <span className={`text-xs font-semibold ${step >= i + 1 ? 'text-primary-700' : 'text-gray-400'}`}>{l}</span>
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">Data Diri</h2>
                <p className="text-sm text-gray-500 mt-1">Lengkapi data diri Anda untuk keperluan analisis demografi.</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Nama <span className="text-danger-500">*</span></label>
                <input type="text" placeholder="Nama lengkap" value={form.nama_pengisi} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.nama_pengisi ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, nama_pengisi: e.target.value}); if (errors.nama_pengisi) setErrors({...errors, nama_pengisi: ""}); }} />
                {errors.nama_pengisi && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.nama_pengisi}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">No. HP <span className="text-danger-500">*</span></label>
                  <input 
                    type="text" 
                    placeholder="08xxxxxxxxxx" 
                    value={form.no_hp} 
                    maxLength={14}
                    className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.no_hp ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} 
                    onChange={(e) => { 
                      const val = e.target.value.replace(/[^0-9\s-]/g, ''); 
                      setForm({...form, no_hp: val.slice(0, 14)}); 
                      if (errors.no_hp) setErrors({...errors, no_hp: ""}); 
                    }} 
                  />
                  {errors.no_hp && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.no_hp}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Kelamin <span className="text-danger-500">*</span></label>
                  <select value={form.jenis_kelamin} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.jenis_kelamin ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, jenis_kelamin: e.target.value}); if (errors.jenis_kelamin) setErrors({...errors, jenis_kelamin: ""}); }}>
                    <option value="">— Pilih —</option>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                  {errors.jenis_kelamin && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.jenis_kelamin}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Umur <span className="text-danger-500">*</span></label>
                  <input type="number" placeholder="Contoh: 35" value={form.umur} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.umur ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, umur: e.target.value}); if (errors.umur) setErrors({...errors, umur: ""}); }} />
                  {errors.umur && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.umur}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Pendidikan Terakhir <span className="text-danger-500">*</span></label>
                  <select value={form.pendidikan_terakhir} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.pendidikan_terakhir ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, pendidikan_terakhir: e.target.value}); if (errors.pendidikan_terakhir) setErrors({...errors, pendidikan_terakhir: ""}); }}>
                    <option value="">— Pilih —</option>
                    {["Tidak sekolah", "SD/Sederajat", "SMP/Sederajat", "SMA/Sederajat", "D1/D2/D3", "D4/S1", "S2", "S3"].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  {errors.pendidikan_terakhir && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.pendidikan_terakhir}</p>}
                </div>
              </div>

              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Tanggal Menerima Layanan <span className="text-danger-500">*</span></label>
                  <input type="date" max={new Date().toISOString().split('T')[0]} value={form.tanggal_menerima_layanan} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.tanggal_menerima_layanan ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, tanggal_menerima_layanan: e.target.value}); if (errors.tanggal_menerima_layanan) setErrors({...errors, tanggal_menerima_layanan: ""}); }} />
                  {errors.tanggal_menerima_layanan && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.tanggal_menerima_layanan}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Pekerjaan <span className="text-danger-500">*</span></label>
                  <select value={form.pekerjaan} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.pekerjaan ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, pekerjaan: e.target.value}); if (errors.pekerjaan) setErrors({...errors, pekerjaan: ""}); }}>
                    <option value="">— Pilih Pekerjaan —</option>
                    {PEKERJAAN_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  {errors.pekerjaan && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.pekerjaan}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Apakah Anda memiliki disabilitas? <span className="text-danger-500">*</span></label>
                <div className="flex gap-6 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="is_disabilitas" value="true" checked={form.is_disabilitas === "true"} onChange={() => { setForm({...form, is_disabilitas: "true"}); if(errors.is_disabilitas) setErrors({...errors, is_disabilitas: ""}); }} className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                    <span className="text-sm text-gray-700">Ya</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="is_disabilitas" value="false" checked={form.is_disabilitas === "false"} onChange={() => { setForm({...form, is_disabilitas: "false", jenis_disabilitas: ""}); if(errors.is_disabilitas) setErrors({...errors, is_disabilitas: ""}); }} className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                    <span className="text-sm text-gray-700">Tidak</span>
                  </label>
                </div>
                {errors.is_disabilitas && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.is_disabilitas}</p>}
              </div>

              {form.is_disabilitas === "true" && (
                <div className="animate-fadeIn">
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Disabilitas <span className="text-danger-500">*</span></label>
                  <select value={form.jenis_disabilitas} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.jenis_disabilitas ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, jenis_disabilitas: e.target.value}); if(errors.jenis_disabilitas) setErrors({...errors, jenis_disabilitas: ""}); }}>
                    <option value="">— Pilih Jenis Disabilitas —</option>
                    {DISABILITAS_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  {errors.jenis_disabilitas && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.jenis_disabilitas}</p>}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Layanan yang Anda Terima <span className="text-danger-500">*</span></label>
                <select value={form.jenis_layanan_survei_id} className={`w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${errors.jenis_layanan_survei_id ? "border-danger-500 bg-danger-50" : "border-gray-300"}`} onChange={(e) => { setForm({...form, jenis_layanan_survei_id: e.target.value}); if (errors.jenis_layanan_survei_id) setErrors({...errors, jenis_layanan_survei_id: ""}); }}>
                  <option value="">— Pilih jenis layanan —</option>
                  {(data.jenis_layanan || []).map((jl: any) => <option key={jl.id} value={jl.id}>{jl.nama_jenis}</option>)}
                </select>
                {errors.jenis_layanan_survei_id && <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12}/> {errors.jenis_layanan_survei_id}</p>}
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Info size={14}/> Anda dapat mengisi survei lebih dari satu kali untuk jenis layanan yang berbeda.</p>
              </div>

              <div className="bg-primary-50 text-primary-800 p-4 rounded-lg text-sm flex gap-3 mt-6">
                <Info size={20} className="shrink-0" />
                <p>Semua field bertanda <span className="text-danger-500 font-bold">*</span> wajib diisi. Data Anda tidak akan ditampilkan ke publik.</p>
              </div>

              <div className="flex justify-end pt-6 border-t mt-8">
                <button type="button" onClick={handleNext} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md">
                  Lanjut <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">Penilaian Layanan</h2>
                <p className="text-sm text-gray-500 mt-1">Berikan penilaian sesuai pengalaman Anda terhadap layanan BKPSDM.</p>
              </div>

              <div className="bg-primary-50 text-primary-800 p-4 rounded-lg text-sm flex items-center gap-3 mb-6 font-medium border border-primary-100">
                <Info size={18} /> Beri penilaian skala 1 (Sangat Tidak Puas) hingga 6 (Sangat Puas).
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-primary-700 flex items-center gap-2 pb-2">
                  <div className="w-1.5 h-6 bg-primary-700 rounded-full"></div> Persepsi Kualitas (IKM/IPKP)
                </h3>
                {renderQ("IKM", "bg-primary-700")}
              </div>

              <div className="space-y-4 pt-8 border-t-2 border-dashed border-gray-200">
                <h3 className="text-lg font-bold text-success-600 flex items-center gap-2 pb-2">
                  <div className="w-1.5 h-6 bg-success-500 rounded-full"></div> Anti Korupsi (IPAK)
                </h3>
                {renderQ("IPAK", "bg-success-600")}
              </div>

              <div className="pt-4">
                <label className="block text-sm font-medium mb-1.5 text-gray-700">Saran / Masukan (Opsional)</label>
                <textarea value={form.saran} className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" rows={3} placeholder="Sampaikan saran atau masukan Anda..." onChange={(e) => setForm({...form, saran: e.target.value})} />
              </div>

              <div className="flex justify-between pt-6 border-t mt-8">
                <button type="button" onClick={() => setStep(1)} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all">
                  <ChevronLeft size={18} /> Kembali
                </button>
                <button type="button" onClick={handleNext} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md">
                  Lanjut <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">Konfirmasi</h2>
                <p className="text-sm text-gray-500 mt-1">Periksa kembali data dan jawaban Anda sebelum dikirim.</p>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 p-4 border-b font-bold text-gray-700">Data Responden</div>
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                  {Object.entries({ 
                    Nama: form.nama_pengisi, 
                    "No. HP": form.no_hp, 
                    "Jenis Kelamin": form.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan', 
                    Umur: `${form.umur} Tahun`, 
                    Pendidikan: form.pendidikan_terakhir, 
                    "Tgl Menerima Layanan": form.tanggal_menerima_layanan,
                    Pekerjaan: form.pekerjaan,
                    Disabilitas: form.is_disabilitas === "true" ? `Ya - ${form.jenis_disabilitas}` : "Tidak",
                    Layanan: data.jenis_layanan.find((j:any) => j.id === form.jenis_layanan_survei_id)?.nama_jenis 
                  }).map(([k, v]) => (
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
                      <span className="font-bold text-primary-700 bg-primary-50 px-3 py-1 rounded-lg shrink-0">{form.jawaban[q.id]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t mt-8">
                <button type="button" onClick={() => setStep(2)} disabled={submitting} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all">
                  <ChevronLeft size={18} /> Kembali
                </button>
                <button type="button" onClick={handleSubmit} disabled={submitting} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md disabled:opacity-50">
                  {submitting ? "Mengirim..." : "Kirim Survei"}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-16 space-y-4 max-w-md mx-auto animate-fadeIn">
              <div className="w-24 h-24 bg-success-100 text-success-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CheckCircle2 size={50} />
              </div>
              <h2 className="text-xl font-bold text-gray-800">Terima Kasih atas Partisipasi Anda</h2>
              <p className="text-gray-600 leading-relaxed">Jawaban Anda telah berhasil kami terima. Masukan Anda sangat berarti untuk peningkatan kualitas pelayanan BKPSDM Kabupaten Buleleng.</p>
              <div className="pt-8">
                <button type="button" onClick={() => window.location.href = '/'} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-md">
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