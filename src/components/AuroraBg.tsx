import React from 'react';

export const AuroraBg: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className="animate-aurora absolute -inset-[10px] opacity-40 blur-[18px] mix-blend-screen"
        style={{
          backgroundImage:
            'repeating-linear-gradient(100deg, rgba(252,186,37,0.28) 0%, rgba(252,186,37,0.1) 10%, transparent 18%, rgba(209,192,166,0.18) 26%, transparent 34%), repeating-linear-gradient(100deg, rgba(160,108,10,0.34) 0%, transparent 15%, rgba(247,166,0,0.2) 25%, transparent 35%)',
          backgroundSize: '300% 200%, 200% 100%',
        }}
      />
    </div>
  );
};
