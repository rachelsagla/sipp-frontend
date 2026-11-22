// src/components/layout/RunningText.tsx
interface RunningTextProps {
  text?: string;
  aktif?: boolean;
}

export default function RunningText({ text, aktif = true }: RunningTextProps) {
  if (!aktif || !text || text.trim() === '') return null;

  // Pecah teks jadi beberapa item (misal dipisah koma atau titik) biar rapi
  const items = text.split('|').map((t) => t.trim()).filter(Boolean);

  return (
    // EFEK FLOATING GLASS: bg-white/90, backdrop-blur-md, border tipis, shadow
    <div className="relative z-30 bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg rounded-2xl overflow-hidden">
      <div className="px-4 py-3 flex items-center gap-4">
        
        {/* BADGE INFO */}
        <span className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shrink-0 tracking-widest uppercase shadow-sm">
          Info
        </span>

        {/* AREA MARQUEE DENGAN MASK FADE KIRI-KANAN */}
        <div 
          className="flex-1 overflow-hidden relative"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)'
          }}
        >
          <div className="animate-marquee whitespace-nowrap text-sm text-slate-600 font-medium flex items-center group">
            {/* Kita loop teksnya 4x biar seamless. Gap-8 biar rapi */}
            {[...items, ...items, ...items, ...items].map((item, index) => (
              <div key={index} className="flex items-center gap-8 mr-8 shrink-0">
                <span>{item}</span>
                {/* Indikator titik biru pengganti emoji toa */}
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600/50" />
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}