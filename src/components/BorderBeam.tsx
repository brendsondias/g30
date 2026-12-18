import React from 'react';

interface BorderBeamProps {
  durationSec?: number;
  className?: string;
}

export const BorderBeam: React.FC<BorderBeamProps> = ({ durationSec = 9, className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`border-beam-ring pointer-events-none absolute inset-0 rounded-[inherit] p-px ${className}`}
    >
      <div
        className="border-beam-spinner absolute left-1/2 top-1/2 aspect-square w-[220%]"
        style={{
          animationDuration: `${durationSec}s`,
          background:
            'conic-gradient(from 0deg, transparent 0deg 255deg, rgba(252,186,37,0.7) 288deg, rgba(255,224,138,0.95) 318deg, rgba(209,192,166,0.75) 338deg, transparent 360deg)',
        }}
      />
    </div>
  );
};
