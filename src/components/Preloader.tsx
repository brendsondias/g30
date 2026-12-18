import React, { useEffect, useState } from 'react';
import { JuninLogo } from './JuninLogo';

export const Preloader: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 680;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setDone(true), 120);
        setTimeout(() => setHidden(true), 520);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (hidden) return null;

  return (
    <div
      aria-hidden={done}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black transition-opacity duration-400 ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        <JuninLogo size="lg" />
        <div className="space-y-2">
          <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.28em] text-[#D1C0A6]">
            CARREGANDO ESTÚDIO G30
          </p>
          <p className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A89F95]">
            {progress}%
          </p>
        </div>
        <div className="h-[2px] w-44 overflow-hidden rounded-full bg-[#1C1609]">
          <div
            className="h-full bg-gradient-to-r from-[#F7A600] via-[#FCBA25] to-[#FFE08A] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
