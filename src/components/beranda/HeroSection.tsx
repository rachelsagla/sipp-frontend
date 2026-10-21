export default function HeroSection() {
  return (
    <section
      className="relative bg-cover bg-center py-20 sm:py-28 lg:py-36"
      style={{ backgroundImage: 'url(/hero-bg.jpg)' }}
    >
      {/* Overlay biru */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 via-blue-800/60 to-blue-900/90"></div>

      {/* Konten */}
      <div className="relative container mx-auto px-4 text-center text-white">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
          Sistem Informasi
          <br />
          Pelayanan Publik
        </h1>
        <p className="text-base sm:text-lg md:text-xl max-w-3xl mx-auto opacity-90 leading-relaxed">
          Satu pintu informasi dan layanan administrasi kepegawaian untuk ASN
          dan masyarakat Kabupaten Buleleng.
        </p>
      </div>
    </section>
  );
}