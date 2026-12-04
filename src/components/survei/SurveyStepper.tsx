// src/components/survei/SurveyStepper.tsx
"use client";
import { useState, useEffect } from "react";
import { showToast } from "@/lib/toast";
import api from "@/lib/axios";
import { CheckCircle2, ChevronRight, ChevronLeft, Info } from "lucide-react";
import Recaptcha from "./Recaptcha";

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

export default function SurveyStepper() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiData, setApiData] = useState<any>(null);

  // reCAPTCHA v2: aktif hanya jika NEXT_PUBLIC_RECAPTCHA_SITE_KEY diisi
  const captchaEnabled = !!process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  
  const [formData, setFormData] = useState({
    nama_pengisi: "", no_hp: "", jenis_kelamin: "", umur: "",
    pendidikan_terakhir: "", jenis_layanan_survei_id: "", 
    tanggal_menerima_layanan: "", pekerjaan: "", 
    is_disabilitas: "", jenis_disabilitas: "",
    saran: "", jawaban: {} as Record<string, number>,
  });

  useEffect(() => {
    api.get("/public/survei/form")
      .then((res) => res.data?.data ? setApiData(res.data.data) : showToast.warning({ message: "Survei sedang ditutup." }))
      .catch(() => showToast.error({ message: "Gagal memuat form survei." }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleNext = () => {
    if (step === 1) {
      const { 
        nama_pengisi, no_hp, jenis_kelamin, umur, pendidikan_terakhir, 
        jenis_layanan_survei_id, tanggal_menerima_layanan, pekerjaan, 
        is_disabilitas, jenis_disabilitas 
      } = formData;

      if (!nama_pengisi || !no_hp || !jenis_kelamin || !umur || !pendidikan_terakhir || !jenis_layanan_survei_id || !tanggal_menerima_layanan || !pekerjaan || is_disabilitas === "") {
        return showToast.warning({ message: "Data belum lengkap. Mohon isi semua kolom bertanda *" });
      }
      if (parseInt(umur) < 20 || parseInt(umur) > 65) return showToast.warning({ message: "Umur minimal 20 dan maksimal 65 tahun." });
      if (!/^[0-9+\-\s]{8,20}$/.test(no_hp)) return showToast.warning({ message: "Format nomor HP tidak valid." });

      const today = new Date().toISOString().split('T')[0];
      if (tanggal_menerima_layanan > today) return showToast.warning({ message: "Tanggal tidak boleh melebihi hari ini." });
      if (is_disabilitas === "true" && !jenis_disabilitas) return showToast.warning({ message: "Pilih jenis disabilitas." });
    }
    if (step === 2 && Object.keys(formData.jawaban).length < apiData.pertanyaan.length) {
      return showToast.warning({ message: "Masih ada pertanyaan yang belum dijawab." });
    }
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async () => {
    if (captchaEnabled && !captchaToken) {
      return showToast.warning({ message: "Centang \"Saya bukan robot\" terlebih dahulu." });
    }
    setIsSubmitting(true);
    try {
      const payload = {
        jenis_layanan_survei_id: formData.jenis_layanan_survei_id,
        nama_pengisi: formData.nama_pengisi,
        no_hp: formData.no_hp,
        jenis_kelamin: formData.jenis_kelamin,
        umur: parseInt(formData.umur),
        pendidikan_terakhir: formData.pendidikan_terakhir,
        tanggal_menerima_layanan: formData.tanggal_menerima_layanan,
        pekerjaan: formData.pekerjaan,
        is_disabilitas: formData.is_disabilitas === "true",
        jenis_disabilitas: formData.is_disabilitas === "true" ? formData.jenis_disabilitas : null,
        saran: formData.saran,
        jawaban: Object.entries(formData.jawaban).map(([id, nilai]) => ({ pertanyaan_id: id, nilai })),
        ...(captchaEnabled && { captcha_token: captchaToken }),
      };
      
      await api.post("/public/survei/submit", payload);
      setStep(4);
    } catch (err: any) {
      setCaptchaReset((n) => n + 1); // token captcha sekali pakai, minta centang ulang
      if (err.response?.status === 422) {
        const errors = err.response.data.errors;
        const firstErr = Object.values(errors)[0] as string[];
        showToast.error({ message: firstErr[0] || "Validasi gagal." });
      } else if (err.response?.status === 429) {
        showToast.error({ message: "Terlalu banyak percobaan. Tunggu 1 menit." });
      } else {
        showToast.error({ message: "Gagal mengirim survei. Periksa koneksi." });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="text-center py-20 font-medium">Memuat form survei...</div>;
  if (!apiData) return <div className="text-center py-20 text-danger-500 font-medium">Survei sedang tidak dibuka.</div>;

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
      <div className="mb-10 flex items-center justify-between relative max-w-xl mx-auto">
        <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-100 -z-10"></div>
        {["Data Diri", "Pertanyaan", "Konfirmasi"].map((label, i) => (
          <div key={i} className="flex flex-col items-center bg-white px-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${step >= i + 1 ? 'bg-primary-700 text-white shadow-lg shadow-primary-200' : 'bg-gray-100 text-gray-400'}`}>{i + 1}</div>
            <span className={`text-xs ${step >= i + 1 ? 'text-primary-700 font-bold' : 'text-gray-400'}`}>{label}</span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-gray-800">Data Diri</h2>
            <p className="text-sm text-gray-500 mt-1">Lengkapi data diri Anda untuk keperluan analisis demografi responden.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Nama <span className="text-danger-500">*</span></label>
            <input type="text" placeholder="Nama lengkap" className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, nama_pengisi: e.target.value})} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">No. HP <span className="text-danger-500">*</span></label>
              <input type="text" placeholder="08xxxxxxxxxx" className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, no_hp: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Kelamin <span className="text-danger-500">*</span></label>
              <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, jenis_kelamin: e.target.value})}>
                <option value="">— Pilih —</option><option value="L">Laki-laki</option><option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Umur <span className="text-danger-500">*</span></label>
              <input type="number" placeholder="Contoh: 35" className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, umur: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Pendidikan Terakhir <span className="text-danger-500">*</span></label>
              <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, pendidikan_terakhir: e.target.value})}>
                <option value="">— Pilih —</option>
                {["Tidak sekolah", "SD/Sederajat", "SMP/Sederajat", "SMA/Sederajat", "D1/D2/D3", "D4/S1", "S2", "S3"].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Tanggal Menerima Layanan <span className="text-danger-500">*</span></label>
              <input type="date" max={new Date().toISOString().split('T')[0]} className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, tanggal_menerima_layanan: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Pekerjaan <span className="text-danger-500">*</span></label>
              <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, pekerjaan: e.target.value})}>
                <option value="">— Pilih Pekerjaan —</option>
                {PEKERJAAN_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Apakah Anda memiliki disabilitas? <span className="text-danger-500">*</span></label>
            <div className="flex gap-6 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="is_disabilitas" value="true" checked={formData.is_disabilitas === "true"} onChange={() => setFormData({...formData, is_disabilitas: "true"})} className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-gray-700">Ya</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="is_disabilitas" value="false" checked={formData.is_disabilitas === "false"} onChange={() => setFormData({...formData, is_disabilitas: "false", jenis_disabilitas: ""})} className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-gray-700">Tidak</span>
              </label>
            </div>
          </div>

          {formData.is_disabilitas === "true" && (
            <div className="animate-fadeIn">
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Disabilitas <span className="text-danger-500">*</span></label>
              <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, jenis_disabilitas: e.target.value})}>
                <option value="">— Pilih Jenis Disabilitas —</option>
                {DISABILITAS_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Jenis Layanan yang Anda Terima <span className="text-danger-500">*</span></label>
            <select className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" onChange={(e) => setFormData({...formData, jenis_layanan_survei_id: e.target.value})}>
              <option value="">— Pilih jenis layanan —</option>
              {apiData.jenis_layanan.map((jl: any) => <option key={jl.id} value={jl.id}>{jl.nama_jenis}</option>)}
            </select>
          </div>
          <div className="bg-primary-50 text-primary-800 p-4 rounded-xl text-sm flex items-start gap-3 mt-6">
            <Info size={20} className="mt-0.5 shrink-0" /><p>Semua field bertanda <span className="text-danger-500 font-bold">*</span> wajib diisi. Data Anda tidak akan ditampilkan ke publik.</p>
          </div>
          <div className="flex justify-end pt-6 border-t mt-8">
            <button onClick={handleNext} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary-200">Lanjut <ChevronRight size={18} /></button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Penilaian Layanan</h2>
            <p className="text-sm text-gray-500 mt-1">Berikan penilaian sesuai pengalaman Anda.</p>
          </div>
          <div className="bg-primary-50 text-primary-800 p-4 rounded-xl text-sm flex items-center gap-3 mb-6">
            <Info size={18} /> Beri penilaian skala 1 (Sangat Tidak Puas) hingga 6 (Sangat Puas).
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-primary-700 flex items-center gap-2"><div className="w-1.5 h-6 bg-primary-700 rounded-full"></div> Persepsi Kualitas Pelayanan</h3>
            {renderQuestions("IKM", "bg-primary-700")}
          </div>
          <div className="space-y-4 pt-6 border-t border-dashed">
            <h3 className="text-lg font-bold text-success-600 flex items-center gap-2"><div className="w-1.5 h-6 bg-success-500 rounded-full"></div> Persepsi Anti Korupsi</h3>
            {renderQuestions("IPAK", "bg-success-500")}
          </div>
          <div className="pt-4">
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Saran / Masukan (opsional)</label>
            <textarea className="w-full border border-gray-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-primary-500" rows={3} placeholder="Sampaikan saran atau masukan Anda..." onChange={(e) => setFormData({...formData, saran: e.target.value})} />
          </div>
          <div className="flex justify-between pt-6 border-t mt-8">
            <button onClick={() => { setStep(1); window.scrollTo(0,0); }} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"><ChevronLeft size={18} /> Kembali</button>
            <button onClick={handleNext} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary-200">Lanjut <ChevronRight size={18} /></button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Konfirmasi</h2>
            <p className="text-sm text-gray-500 mt-1">Periksa kembali data dan jawaban Anda sebelum dikirim.</p>
          </div>
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-gray-50 p-4 border-b font-bold text-gray-700">Data Responden</div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              {Object.entries({ 
                Nama: formData.nama_pengisi, 
                "No. HP": formData.no_hp, 
                "Jenis Kelamin": formData.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan', 
                Umur: `${formData.umur} Tahun`, 
                Pendidikan: formData.pendidikan_terakhir, 
                "Tgl Menerima": formData.tanggal_menerima_layanan,
                Pekerjaan: formData.pekerjaan,
                Disabilitas: formData.is_disabilitas === "true" ? `Ya - ${formData.jenis_disabilitas}` : "Tidak",
                Layanan: apiData.jenis_layanan.find((j:any) => j.id === formData.jenis_layanan_survei_id)?.nama_jenis 
              }).map(([k, v]) => (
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
                  <span className="font-bold text-primary-700 bg-primary-50 px-3 py-1 rounded-lg shrink-0">{formData.jawaban[q.id]}</span>
                </div>
              ))}
            </div>
          </div>
          {captchaEnabled && (
            <div className="flex justify-center pt-2">
              <Recaptcha onVerify={setCaptchaToken} resetKey={captchaReset} />
            </div>
          )}
          <div className="flex justify-between pt-6 border-t mt-8">
            <button onClick={() => { setStep(2); window.scrollTo(0,0); }} disabled={isSubmitting} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"><ChevronLeft size={18} /> Kembali</button>
            <button onClick={handleSubmit} disabled={isSubmitting || (captchaEnabled && !captchaToken)} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary-200 disabled:opacity-50">
              {isSubmitting ? "Mengirim..." : "Kirim Survei"}
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="text-center py-16 space-y-4 max-w-md mx-auto">
          <div className="w-24 h-24 bg-success-100 text-success-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"><CheckCircle2 size={50} /></div>
          <h2 className="text-xl font-bold text-gray-800">Terima Kasih atas Partisipasi Anda</h2>
          <p className="text-gray-600 leading-relaxed">Jawaban Anda telah berhasil kami terima.</p>
          <div className="pt-8"><button onClick={() => window.location.href = '/'} className="bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary-200">Kembali ke Beranda</button></div>
        </div>
      )}
    </div>
  );
}