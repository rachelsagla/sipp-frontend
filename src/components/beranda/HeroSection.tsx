export default function HeroSection() {
  return (
    <section className="relative w-full h-[500px] md:h-[550px] flex items-center bg-slate-900 overflow-hidden">
      
      {/* BACKGROUND IMAGE */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-no-repeat"
        style={{ 
          backgroundImage: "url('/hero-bg.jpg')",
          backgroundPosition: 'center 41%', 
          backgroundSize: 'cover',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/40 to-transparent"></div>
      </div>

      {/* KONTEN */}
      <div className="relative z-10 container mx-auto px-6 md:px-12">
        <div className="max-w-2xl">
          <p className="text-sm md:text-base font-medium text-blue-200 mb-3 tracking-wide">
            Portal Resmi BKPSDM Kabupaten Buleleng
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.15] mb-6 tracking-tight drop-shadow-xl">
            Sistem Informasi <br/>
            Pelayanan Publik
          </h1>
          <p className="text-base md:text-lg text-slate-100 leading-relaxed max-w-xl drop-shadow-lg">
            Satu pintu informasi dan layanan administrasi kepegawaian untuk ASN dan masyarakat Kabupaten Buleleng.
          </p>
        </div>
      </div>

      {/* TRANSISI KE BAWAH - DIUBAH JADI LEBIH TIPIS DAN TRANSPARAN */}
      <div className="absolute bottom-0 left-0 w-full h-18 bg-gradient-to-t from-gray-50 to-transparent z-10 pointer-events-none"></div>
    </section>
  );
}