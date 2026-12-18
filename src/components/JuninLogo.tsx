import React from 'react';

interface JuninLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const JuninLogo: React.FC<JuninLogoProps> = ({ className = '', size = 'md' }) => {
  const badgeSize =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-9 w-9 sm:h-10 sm:w-10';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-full border border-[#FCBA25]/55 bg-[#0C0A05] shadow-[0_0_20px_rgba(252,186,37,0.18)] ${badgeSize}`}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full p-0.5" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#0B0B0B" stroke="#FCBA25" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="22.5" fill="none" stroke="#FCBA25" strokeOpacity="0.28" strokeWidth="1" />
          <text
            x="32"
            y="34"
            textAnchor="middle"
            fill="#FCBA25"
            fontFamily="Arial Black, Impact, sans-serif"
            fontWeight="900"
            fontSize="17"
            letterSpacing="0.8"
          >
            G30
          </text>
          <text
            x="32"
            y="47"
            textAnchor="middle"
            fill="#F5F1EA"
            fontFamily="monospace"
            fontWeight="700"
            fontSize="7"
            letterSpacing="1.2"
          >
            ESTÉTICA
          </text>
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.06em] text-[#F5F1EA] sm:text-xs">
          G30 <span className="text-[#FCBA25]">ESTÉTICA</span>
        </span>
        <span className="mt-0.5 font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.18em] text-[#A89F95]">
          Automotiva
        </span>
      </div>
    </div>
  );
};
