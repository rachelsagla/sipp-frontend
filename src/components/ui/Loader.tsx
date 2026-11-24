// src/components/ui/Loader.tsx
'use client';

export default function Loader({ loaded = false }: { loaded?: boolean }) {
  return (
    <div className={`js-preloader ${loaded ? 'loaded' : ''}`}>
      
      {/* Animasi Jelly Baru */}
      <div className="jelly"></div>
      
      {/* SVG Filter untuk efek "ooze" (meleleh) pada animasi jelly */}
      <svg className="jelly-maker">
        <defs>
          <filter id="uib-jelly-ooze">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="ooze"
            />
            <feBlend in="SourceGraphic" in2="ooze" />
          </filter>
        </defs>
      </svg>

    </div>
  );
}