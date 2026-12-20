// src/app/survei/page.tsx
"use client";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { showToast } from "@/lib/toast";
import api from "@/lib/axios";
import Recaptcha from "@/components/survei/Recaptcha";
import {
  CheckCircle2, ChevronRight, ChevronLeft, Info, Target, Clock,
  ShieldCheck, ArrowRight, CalendarX, AlertCircle, Check,
} from "lucide-react";

const SCALE = [
  { v: 1, t: "Sangat Tidak Puas" }, { v: 2, t: "Tidak Puas" },
  { v: 3, t: "Kurang Puas" }, { v: 4, t: "Cukup Puas" },
  { v: 5, t: "Puas" }, { v: 6, t: "Sangat Puas" },
];

const PEKERJAAN_OPTIONS = [
  "ASN", "Swasta", "Pelajar/Mahasiswa", "Pensiunan", "TNI",
  "Wirausaha", "Petani/Nelayan", "Lainnya", "POLRI",
  "Ibu Rumah Tangga", "Pekerja Lepas/Freelance"
];

const DISABILITAS_OPTIONS = ["Fisik", "Intelektual", "Mental", "Sensorik"];
const MIN_FILL_SECONDS = 30;

// Progres survei disimpan di sessionStorage supaya tidak hilang saat halaman di-refresh
const STORAGE_KEY = "survei_progres_v1";
const STORAGE_TTL_MS = 6 * 60 * 60 * 1000; // 6 jam

/* ---------- Style helpers (hanya tampilan) ---------- */
const inputCls = (err?: string) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-base sm:text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:ring-4 ${
    err
      ? "border-danger-500 bg-danger-50 focus:border-danger-500 focus:ring-danger-50"
      : "border-gray-200 hover:border-gray-300 focus:border-primary-500 focus:ring-primary-100"
  }`;

const labelCls = "block text-sm font-semibold mb-2 text-gray-800";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary-700 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-800 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300 active:scale-[0.98] disabled:opacity-50";

const FieldError = ({ msg }: { msg?: string }) =>
  msg ? (
    <p className="text-danger-500 text-xs mt-1.5 flex items-center gap-1.5 font-medium">
      <AlertCircle size={13} /> {msg}
    </p>
  ) : null;

const Req = () => <span className="text-danger-500 ml-0.5">*</span>;

const SectionTitle = ({ title, desc }: { title: string; desc: string }) => (
  <div className="text-center mb-6 sm:mb-8">
    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
    <p className="text-sm text-gray-500 mt-1.5">{desc}</p>
  </div>
);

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

  // reCAPTCHA v2: aktif hanya jika NEXT_PUBLIC_RECAPTCHA_SITE_KEY diisi
  const captchaEnabled = !!process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    api.get("/public/survei/form")
      .then((res) => {
        if (res.data?.data) {
          setData(res.data.data);
          startTime.current = Date.now();

          // Pulihkan progres yang tersimpan (bila ada)
          try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            const saved = raw ? JSON.parse(raw) : null;
            if (saved && Date.now() - (saved.savedAt || 0) < STORAGE_TTL_MS) {
              if (saved.step === 4) {
                setStep(4);
              } else if (saved.form) {
                const validIds = new Set((res.data.data.pertanyaan || []).map((q: any) => String(q.id)));
                const jawaban: Record<string, number> = {};
                Object.entries(saved.form.jawaban || {}).forEach(([id, v]) => {
                  if (validIds.has(String(id))) jawaban[id] = v as number;
                });
                setForm((prev) => ({ ...prev, ...saved.form, jawaban }));
                if (saved.step >= 1 && saved.step <= 3) setStep(saved.step);
              }
            }
          } catch {
            // abaikan bila penyimpanan tidak tersedia / rusak
          }
          setHydrated(true);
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

  useEffect(() => {
    setStep(0);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  // Simpan progres setiap kali langkah / isian berubah (setelah pemulihan selesai)
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(step === 4 ? { step: 4, savedAt: Date.now() } : { step, form, savedAt: Date.now() })
      );
    } catch {
      // abaikan
    }
  }, [hydrated, step, form]);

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

    if (captchaEnabled && !captchaToken) {
      showToast.warning({ message: 'Centang "Saya bukan robot" terlebih dahulu.' });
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
        ...(captchaEnabled && { captcha_token: captchaToken }),
      };

      await api.post("/public/survei/submit", payload);
      setStep(4);
    } catch (err: any) {
      setCaptchaReset((n) => n + 1); // token captcha sekali pakai, minta centang ulang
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-32">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-primary-700" />
        <p className="text-sm font-medium text-gray-500">Memuat data...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fadeIn">
        <div className="bg-white p-8 md:p-16 rounded-2xl shadow-sm border border-gray-200 w-full flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-danger-50 text-danger-500 rounded-full flex items-center justify-center mb-6 ring-8 ring-danger-50">
            <CalendarX size={44} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 tracking-tight">Survei Belum Dibuka</h2>
          <p className="text-gray-500 leading-relaxed text-base max-w-md mb-8">
            Mohon maaf, saat ini belum ada periode survei yang aktif. Silakan kembali lagi nanti atau hubungi admin untuk informasi lebih lanjut.
          </p>
          <button onClick={() => window.location.href = "/"} className={btnPrimary}>
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const totalQ = data.pertanyaan.length;
  const answeredQ = Object.keys(form.jawaban).length;
  const progressPct = totalQ > 0 ? Math.round((answeredQ / totalQ) * 100) : 0;

  // 🆕 PEMISAHAN PERTANYAAN (ANTI DUPLIKAT)
  // IKM Section: ambil yang ada IKM atau IPKP, tapi BUKAN IPAK (biar gak dobel)
  const ikmQuestions = data.pertanyaan.filter((q: any) =>
    (q.dipakai_untuk.includes("IKM") || q.dipakai_untuk.includes("IPKP")) && !q.dipakai_untuk.includes("IPAK")
  );
  // IPAK Section: ambil semua yang ada IPAK
  const ipakQuestions = data.pertanyaan.filter((q: any) => q.dipakai_untuk.includes("IPAK"));

  const renderQ = (questions: any[], color: string) => questions.map((q: any, i: number) => (
    <div key={q.id} className="border border-gray-200 rounded-xl p-4 sm:p-5 md:p-6 bg-white mb-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3 mb-5">
        <span className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0 transition-colors ${
          form.jawaban[q.id] !== undefined ? `${color} text-white shadow-sm` : "bg-gray-100 text-gray-500"
        }`}>
          {form.jawaban[q.id] !== undefined ? <Check size={14} strokeWidth={3} /> : i + 1}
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
            className={`flex flex-col items-center justify-center py-2 sm:py-3 px-1 rounded-xl border-2 transition-all duration-200 ${
              form.jawaban[q.id] === opt.v
                ? `${color} text-white border-transparent shadow-md -translate-y-0.5`
                : "bg-white border-gray-100 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <span className={`text-lg sm:text-xl font-bold ${form.jawaban[q.id] === opt.v ? "text-white" : "text-gray-800"}`}>
              {opt.v}
            </span>
            <span className={`text-[9px] sm:text-[11px] text-center leading-tight mt-1 ${form.jawaban[q.id] === opt.v ? "text-white/90 font-medium" : "text-gray-400"}`}>
              {opt.t}
            </span>
          </button>
        ))}
      </div>
    </div>
  ));

  return (
    <div className={`w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 ${step === 0 ? "max-w-5xl" : "max-w-4xl"}`}>
      <div style={{ position: "absolute", left: "-9999px", opacity: 0 }} aria-hidden="true">
        <input type="text" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
      </div>

      {step === 0 && (
        <div className="animate-fadeIn">
          <section className="rounded-2xl bg-primary-700 text-white shadow-sm border border-primary-800">
            <div className="grid lg:grid-cols-12 gap-8 md:gap-10 items-center px-5 py-8 sm:px-8 md:px-12 md:py-10">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3 mb-5">
                  <span className="h-px w-8 bg-white/60" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                    BKPSDM Kabupaten Buleleng
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight tracking-tight mb-4">
                  Survei Kepuasan dan Persepsi Pelayanan BKPSDM
                </h1>
                <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed mb-6">
                  Partisipasi Bapak/Ibu sangat berarti dalam membantu kami meningkatkan kualitas pelayanan BKPSDM.
                </p>

                  <div className="flex flex-col items-start gap-3">
                    <button
                      type="button"
                      onClick={() => { setStep(1); window.scrollTo(0, 0); }}
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-8 py-3.5 text-base font-bold text-primary-800 shadow-md transition-all hover:bg-gray-50 hover:shadow-lg active:scale-[0.98]"
                    >
                      Mulai Survei <ArrowRight size={18} />
                    </button>
                    <p className="text-xs sm:text-sm text-white/70">
                      Dengan melanjutkan, Anda menyetujui kebijakan privasi kami.
                    </p>
                  </div>
                </div>

              <div className="hidden lg:block lg:col-span-5" aria-hidden="true">
                <div className="mx-auto max-w-sm rounded-xl bg-white p-6 text-gray-900 shadow-xl">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-3">Contoh tampilan</p>
                  <p className="font-semibold leading-snug mb-5">Seberapa puas Anda terhadap pelayanan yang diterima?</p>
                  <div className="grid grid-cols-6 gap-2 mb-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div
                        key={n}
                        className={`flex h-10 items-center justify-center rounded-lg text-sm font-bold ${
                          n === 5 ? "bg-primary-700 text-white" : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {n}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>Sangat Tidak Puas</span>
                    <span>Sangat Puas</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 mt-8 md:mt-10 md:divide-x divide-gray-200">
            <div className="md:pr-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-bold text-primary-700">01</span>
                <span className="h-px flex-1 bg-gray-200" />
                <Target size={18} className="text-gray-400" />
              </div>
              <h3 className="font-bold text-gray-900 mb-1.5">Tujuan Survei</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Mengukur tingkat kepuasan masyarakat terhadap kualitas pelayanan serta persepsi integritas pelayanan di lingkungan BKPSDM.</p>
            </div>

            <div className="md:px-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-bold text-primary-700">02</span>
                <span className="h-px flex-1 bg-gray-200" />
                <Clock size={18} className="text-gray-400" />
              </div>
              <h3 className="font-bold text-gray-900 mb-1.5">Estimasi Waktu</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Waktu pengisian survei sekitar 3–5 menit.</p>
            </div>

            <div className="md:pl-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-bold text-primary-700">03</span>
                <span className="h-px flex-1 bg-gray-200" />
                <ShieldCheck size={18} className="text-gray-400" />
              </div>
              <h3 className="font-bold text-gray-900 mb-1.5">Kerahasiaan Data</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Data responden bersifat rahasia dan hanya digunakan untuk kepentingan evaluasi serta pengambilan kebijakan pelayanan (sistem akan menampilkan data secara agregat).</p>
            </div>
          </div>
        </div>
      )}

      {step > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-8 md:p-10 animate-fadeIn">
          {step < 4 && (
            <div className="mb-8 sm:mb-12 flex items-start max-w-md mx-auto">
              {["Data Diri", "Pertanyaan", "Konfirmasi"].map((l, i) => (
                <div key={i} className={`flex items-start ${i < 2 ? "flex-1" : ""}`}>
                  <div className="flex flex-col items-center w-14 sm:w-16">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm mb-2 transition-all ${
                      step > i + 1
                        ? "bg-primary-700 text-white"
                        : step === i + 1
                        ? "bg-primary-700 text-white ring-4 ring-primary-100 shadow-md"
                        : "bg-gray-100 text-gray-400"
                    }`}>
                      {step > i + 1 ? <Check size={16} strokeWidth={3} /> : i + 1}
                    </div>
                    <span className={`text-[10px] sm:text-xs font-semibold whitespace-nowrap ${step >= i + 1 ? "text-primary-700" : "text-gray-400"}`}>{l}</span>
                  </div>
                  {i < 2 && (
                    <div className={`flex-1 h-0.5 mt-4 sm:mt-5 rounded-full transition-colors ${step > i + 1 ? "bg-primary-700" : "bg-gray-200"}`} />
                  )}
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5 sm:space-y-6">
              <SectionTitle title="Data Diri" desc="Lengkapi data diri Anda untuk keperluan analisis demografi." />

              <div>
                <label className={labelCls}>Nama <Req /></label>
                <input type="text" placeholder="Nama lengkap" value={form.nama_pengisi} className={inputCls(errors.nama_pengisi)} onChange={(e) => { setForm({...form, nama_pengisi: e.target.value}); if (errors.nama_pengisi) setErrors({...errors, nama_pengisi: ""}); }} />
                <FieldError msg={errors.nama_pengisi} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className={labelCls}>No. HP <Req /></label>
                  <input
                    type="text"
                    placeholder="08xxxxxxxxxx"
                    value={form.no_hp}
                    maxLength={14}
                    className={inputCls(errors.no_hp)}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9\s-]/g, '');
                      setForm({...form, no_hp: val.slice(0, 14)});
                      if (errors.no_hp) setErrors({...errors, no_hp: ""});
                    }}
                  />
                  <FieldError msg={errors.no_hp} />
                </div>

                <div>
                  <label className={labelCls}>Jenis Kelamin <Req /></label>
                  <select value={form.jenis_kelamin} className={inputCls(errors.jenis_kelamin)} onChange={(e) => { setForm({...form, jenis_kelamin: e.target.value}); if (errors.jenis_kelamin) setErrors({...errors, jenis_kelamin: ""}); }}>
                    <option value="">— Pilih —</option>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                  <FieldError msg={errors.jenis_kelamin} />
                </div>

                <div>
                  <label className={labelCls}>Umur <Req /></label>
                  <input type="number" placeholder="Contoh: 35" value={form.umur} className={inputCls(errors.umur)} onChange={(e) => { setForm({...form, umur: e.target.value}); if (errors.umur) setErrors({...errors, umur: ""}); }} />
                  <FieldError msg={errors.umur} />
                </div>

                <div>
                  <label className={labelCls}>Pendidikan Terakhir <Req /></label>
                  <select value={form.pendidikan_terakhir} className={inputCls(errors.pendidikan_terakhir)} onChange={(e) => { setForm({...form, pendidikan_terakhir: e.target.value}); if (errors.pendidikan_terakhir) setErrors({...errors, pendidikan_terakhir: ""}); }}>
                    <option value="">— Pilih —</option>
                    {["Tidak sekolah", "SD/Sederajat", "SMP/Sederajat", "SMA/Sederajat", "D1/D2/D3", "D4/S1", "S2", "S3"].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  <FieldError msg={errors.pendidikan_terakhir} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Pekerjaan <Req /></label>
                <select value={form.pekerjaan} className={inputCls(errors.pekerjaan)} onChange={(e) => { setForm({...form, pekerjaan: e.target.value}); if (errors.pekerjaan) setErrors({...errors, pekerjaan: ""}); }}>
                  <option value="">— Pilih Pekerjaan —</option>
                  {PEKERJAAN_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
                <FieldError msg={errors.pekerjaan} />
              </div>

              <div>
                <label className={labelCls}>Apakah Anda memiliki disabilitas? <Req /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center gap-3 cursor-pointer rounded-xl border px-3 sm:px-4 py-2.5 sm:py-3 transition-all ${
                    form.is_disabilitas === "true"
                      ? "border-primary-600 bg-primary-50 ring-4 ring-primary-100"
                      : errors.is_disabilitas ? "border-danger-500 bg-danger-50" : "border-gray-200 bg-white hover:border-gray-300"
                  }`}>
                    <input type="radio" name="is_disabilitas" value="true" checked={form.is_disabilitas === "true"} onChange={() => { setForm({...form, is_disabilitas: "true"}); if(errors.is_disabilitas) setErrors({...errors, is_disabilitas: ""}); }} className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                    <span className="text-sm font-medium text-gray-800">Ya</span>
                  </label>
                  <label className={`flex items-center gap-3 cursor-pointer rounded-xl border px-3 sm:px-4 py-2.5 sm:py-3 transition-all ${
                    form.is_disabilitas === "false"
                      ? "border-primary-600 bg-primary-50 ring-4 ring-primary-100"
                      : errors.is_disabilitas ? "border-danger-500 bg-danger-50" : "border-gray-200 bg-white hover:border-gray-300"
                  }`}>
                    <input type="radio" name="is_disabilitas" value="false" checked={form.is_disabilitas === "false"} onChange={() => { setForm({...form, is_disabilitas: "false", jenis_disabilitas: ""}); if(errors.is_disabilitas) setErrors({...errors, is_disabilitas: ""}); }} className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                    <span className="text-sm font-medium text-gray-800">Tidak</span>
                  </label>
                </div>
                <FieldError msg={errors.is_disabilitas} />
              </div>

              {form.is_disabilitas === "true" && (
                <div className="animate-fadeIn">
                  <label className={labelCls}>Jenis Disabilitas <Req /></label>
                  <select value={form.jenis_disabilitas} className={inputCls(errors.jenis_disabilitas)} onChange={(e) => { setForm({...form, jenis_disabilitas: e.target.value}); if(errors.jenis_disabilitas) setErrors({...errors, jenis_disabilitas: ""}); }}>
                    <option value="">— Pilih Jenis Disabilitas —</option>
                    {DISABILITAS_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                  <FieldError msg={errors.jenis_disabilitas} />
                </div>
              )}

              <div>
                <label className={labelCls}>Jenis Layanan yang Anda Terima <Req /></label>
                <select value={form.jenis_layanan_survei_id} className={inputCls(errors.jenis_layanan_survei_id)} onChange={(e) => { setForm({...form, jenis_layanan_survei_id: e.target.value}); if (errors.jenis_layanan_survei_id) setErrors({...errors, jenis_layanan_survei_id: ""}); }}>
                  <option value="">— Pilih jenis layanan —</option>
                  {(data.jenis_layanan || []).map((jl: any) => <option key={jl.id} value={jl.id}>{jl.nama_jenis}</option>)}
                </select>
                <FieldError msg={errors.jenis_layanan_survei_id} />
                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5"><Info size={14}/> Anda dapat mengisi survei lebih dari satu kali untuk jenis layanan yang berbeda.</p>
              </div>

              <div>
                <label className={labelCls}>Tanggal Menerima Layanan <Req /></label>
                <input type="date" max={new Date().toISOString().split('T')[0]} value={form.tanggal_menerima_layanan} className={inputCls(errors.tanggal_menerima_layanan)} onChange={(e) => { setForm({...form, tanggal_menerima_layanan: e.target.value}); if (errors.tanggal_menerima_layanan) setErrors({...errors, tanggal_menerima_layanan: ""}); }} />
                <FieldError msg={errors.tanggal_menerima_layanan} />
              </div>

              <div className="bg-primary-50 border border-primary-100 text-primary-800 p-4 rounded-xl text-sm flex gap-3 mt-6">
                <Info size={20} className="shrink-0 mt-0.5" />
                <p>Semua field bertanda <span className="text-danger-500 font-bold">*</span> wajib diisi. Data Anda tidak akan ditampilkan ke publik.</p>
              </div>

              <div className="flex justify-end pt-5 sm:pt-6 border-t border-gray-100 mt-6 sm:mt-8">
                <button type="button" onClick={handleNext} className={btnPrimary}>
                  Lanjut <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 sm:space-y-6">
              <SectionTitle title="Penilaian Layanan" desc="Berikan penilaian sesuai pengalaman Anda terhadap layanan BKPSDM." />

              <div className="bg-primary-50 border border-primary-100 text-primary-800 p-4 rounded-xl text-xs sm:text-sm flex items-start sm:items-center gap-3 font-medium">
                <Info size={18} className="shrink-0" /> Beri penilaian skala 1 (Sangat Tidak Puas) hingga 6 (Sangat Puas).
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="text-gray-600">Progres pengisian</span>
                  <span className="text-primary-700">{answeredQ} / {totalQ} terjawab</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                  <div className="h-full rounded-full bg-primary-700 transition-all duration-300" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-primary-700 flex items-center gap-3 pb-1">
                  <div className="w-1.5 h-5 sm:h-6 bg-primary-700 rounded-full"></div> Persepsi Kualitas (IKM/IPKP)
                </h3>
                {renderQ(ikmQuestions, "bg-primary-700")}
              </div>

              {/*  SECTION IPAK (Hanya Menampilkan Pertanyaan IPAK, Termasuk yang IKM+IPAK) */}
              <div className="space-y-4 pt-6 sm:pt-8 border-t-2 border-dashed border-gray-200">
                <h3 className="text-base sm:text-lg font-bold text-success-600 flex items-center gap-3 pb-1">
                  <div className="w-1.5 h-5 sm:h-6 bg-success-500 rounded-full"></div> Anti Korupsi (IPAK)
                </h3>
                {renderQ(ipakQuestions, "bg-success-600")}
              </div>

              <div className="pt-4">
                <label className={labelCls}>Saran / Masukan <span className="text-gray-400 font-normal">(Opsional)</span></label>
                <textarea value={form.saran} className={`${inputCls()} resize-none`} rows={3} placeholder="Sampaikan saran atau masukan Anda..." onChange={(e) => setForm({...form, saran: e.target.value})} />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-5 sm:pt-6 border-t border-gray-100 mt-6 sm:mt-8">
                <button type="button" onClick={() => setStep(1)} className={`${btnGhost} w-full sm:w-auto`}>
                  <ChevronLeft size={18} /> Kembali
                </button>
                <button type="button" onClick={handleNext} className={`${btnPrimary} w-full sm:w-auto`}>
                  Lanjut <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 sm:space-y-6">
              <SectionTitle title="Konfirmasi" desc="Periksa kembali data dan jawaban Anda sebelum dikirim." />

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200 font-bold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-primary-700 rounded-full"></div> Data Responden
                </div>
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 sm:gap-y-4 text-sm">
                  {Object.entries({
                    Nama: form.nama_pengisi,
                    "No. HP": form.no_hp,
                    "Jenis Kelamin": form.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
                    Umur: `${form.umur} Tahun`,
                    Pendidikan: form.pendidikan_terakhir,
                    Pekerjaan: form.pekerjaan,
                    Disabilitas: form.is_disabilitas === "true" ? `Ya - ${form.jenis_disabilitas}` : "Tidak",
                    Layanan: data.jenis_layanan.find((j:any) => j.id === form.jenis_layanan_survei_id)?.nama_jenis,
                    "Tgl Menerima Layanan": form.tanggal_menerima_layanan,
                  }).map(([k, v]) => (
                    <div key={k} className="flex flex-col border-b border-gray-100 pb-2 sm:pb-3 md:border-none md:pb-0">
                      <span className="text-gray-500 text-[11px] sm:text-xs mb-0.5 sm:mb-1 uppercase tracking-wide">{k}</span>
                      <span className="font-semibold text-gray-900 text-sm sm:text-base">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200 font-bold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-primary-700 rounded-full"></div> Ringkasan Jawaban
                </div>
                <div className="p-4 sm:p-5 space-y-3">
                  {data.pertanyaan.map((q: any, idx: number) => (
                    <div key={q.id} className="flex justify-between border-b border-gray-100 pb-2 sm:pb-3 last:border-0 last:pb-0 items-start gap-3 sm:gap-4">
                      <span className="text-xs sm:text-sm text-gray-700 leading-relaxed"><span className="font-bold text-gray-400 mr-1">{idx + 1}.</span> {q.teks_pertanyaan}</span>
                      <span className="font-bold text-primary-700 bg-primary-50 border border-primary-100 min-w-[2rem] sm:min-w-[2.25rem] text-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-md sm:rounded-lg shrink-0 text-xs sm:text-sm">{form.jawaban[q.id]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {captchaEnabled && (
                <div className="flex justify-center">
                  <Recaptcha onVerify={setCaptchaToken} resetKey={captchaReset} />
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-5 sm:pt-6 border-t border-gray-100 mt-6 sm:mt-8">
                <button type="button" onClick={() => setStep(2)} disabled={submitting} className={`${btnGhost} w-full sm:w-auto`}>
                  <ChevronLeft size={18} /> Kembali
                </button>
                <button type="button" onClick={handleSubmit} disabled={submitting || (captchaEnabled && !captchaToken)} className={`${btnPrimary} w-full sm:w-auto`}>
                  {submitting ? "Mengirim..." : "Kirim Survei"}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-10 sm:py-14 space-y-4 max-w-md mx-auto animate-fadeIn">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-success-100 text-success-500 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 ring-8 ring-success-50">
                <CheckCircle2 size={40} className="sm:w-[50px] sm:h-[50px]" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">Terima Kasih atas Partisipasi Anda</h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">Jawaban Anda telah berhasil kami terima. Masukan Anda sangat berarti untuk peningkatan kualitas pelayanan BKPSDM Kabupaten Buleleng.</p>
              <div className="pt-6 sm:pt-8">
                <button type="button" onClick={() => window.location.href = '/'} className={`${btnPrimary} w-full sm:w-auto`}>
                  Kembali ke Beranda
                </button>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
                      window.location.reload();
                    }}
                    className="text-sm font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
                  >
                    Isi survei lagi
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}