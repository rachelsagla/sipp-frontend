interface RunningTextProps {
  text?: string;
}

export default function RunningText({
  text = '📢 Jam Pelayanan BKPSDM: Senin–Jumat 08.00–15.30 WITA',
}: RunningTextProps) {
  return (
    <div className="bg-blue-800 text-white overflow-hidden border-b border-white/20">
      <div className="container mx-auto px-4 py-2 flex items-center gap-3">
        <span className="bg-yellow-400 text-blue-900 text-xs font-bold px-3 py-1 rounded-full shrink-0">
          INFO
        </span>
        <div className="flex-1 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap text-sm">
            <span className="mx-6">📢 {text}</span>
            <span className="mx-6">📢 {text}</span>
            <span className="mx-6">📢 {text}</span>
          </div>
        </div>
      </div>
    </div>
  );
}