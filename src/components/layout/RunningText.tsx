// src/components/layout/RunningText.tsx
interface RunningTextProps {
  text?: string;
  aktif?: boolean;
}

export default function RunningText({ text, aktif = true }: RunningTextProps) {
  if (!aktif || !text || text.trim() === '') return null;

  const items = text.split('|').map((t) => t.trim()).filter(Boolean);

  return (
    <div className="w-full px-4">
      <div className="relative z-30 bg-white/90 backdrop-blur-md border border-primary-500 shadow-[0_4px_20px_-4px_rgba(5,38,89,0.3)] rounded-2xl overflow-hidden">
        <div className="px-4 py-3 flex items-center gap-4">
          
          <span className="bg-primary-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shrink-0 tracking-widest uppercase shadow-sm">
            Info
          </span>

          <div 
            className="flex-1 overflow-hidden relative"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)'
            }}
          >
            <div className="animate-marquee whitespace-nowrap text-sm text-gray-600 font-medium flex items-center group">
              {[...items, ...items, ...items, ...items].map((item, index) => (
                <div key={index} className="flex items-center gap-8 mr-8 shrink-0">
                  <span>{item}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-600/50" />
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}