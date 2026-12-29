import React, { useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { BEFORE_AFTER_ITEMS, type BeforeAfterItem } from '../data/siteData';
import { BorderBeam } from './BorderBeam';
import { Reveal } from './Reveal';

interface BeforeAfterSliderProps {
  eyebrow?: string;
  title?: string;
  items?: BeforeAfterItem[];
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  eyebrow = 'Antes & Depois no box',
  title = 'O mesmo carro. Outro nível.',
  items = BEFORE_AFTER_ITEMS,
}) => {
  const [selectedId, setSelectedId] = useState(items[0]?.id || BEFORE_AFTER_ITEMS[0].id);
  const [percent, setPercent] = useState(50);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const preloadedRef = useRef(false);

  const preloadAllImages = () => {
    if (preloadedRef.current) return;
    preloadedRef.current = true;
    items.forEach((item) => {
      [item.beforeImage, item.afterImage].forEach((src) => {
        if (!src) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    });
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          preloadAllImages();
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [items]);

  const current = items.find((item) => item.id === selectedId) || items[0] || BEFORE_AFTER_ITEMS[0];

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(4, Math.min(96, Math.round(raw))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPercent((p) => Math.max(4, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPercent((p) => Math.min(96, p + 4));
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative border-t border-[#1E1011] bg-[#090707] py-12 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Controls */}
          <Reveal className="space-y-5 sm:space-y-6 lg:col-span-5">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FCBA25]">
                {eyebrow}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl leading-tight text-[#F5F1EA] sm:text-4xl">
                {title}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Comparativos Antes e Depois"
              className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:gap-2.5 sm:overflow-visible sm:pb-0"
            >
              {items.map((item) => {
                const active = item.id === current.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onMouseEnter={preloadAllImages}
                    onClick={() => {
                      preloadAllImages();
                      setSelectedId(item.id);
                      setPercent(50);
                    }}
                    className={`min-w-[132px] shrink-0 rounded-lg border px-3 py-2.5 text-left transition-colors sm:min-w-0 ${
                      active
                        ? 'border-[#FCBA25] bg-[#1D1607] text-[#F5F1EA]'
                        : 'border-[#241E11] bg-[#0D0B07] text-[#A89F95] hover:border-[#4A3B17] hover:text-[#F5F1EA]'
                    }`}
                  >
                    <span className="block font-[family-name:var(--font-mono)] text-[10px] text-[#D1C0A6]">
                      {item.code}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold sm:text-sm">
                      {item.tabLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#241E11] pt-5">
              <h3 className="text-base font-semibold text-[#F5F1EA]">{current.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A89F95]">{current.description}</p>
            </div>
          </Reveal>

          {/* Right Interactive Slider */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-xl border border-[#33270B] bg-[#0D0B07]">
              <BorderBeam durationSec={10} />
              <div
                ref={trackRef}
                role="slider"
                tabIndex={0}
                aria-label={`Comparador Antes e Depois: ${current.title}`}
                aria-valuemin={4}
                aria-valuemax={96}
                aria-valuenow={percent}
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative aspect-[16/10] w-full cursor-ew-resize select-none overflow-hidden touch-none"
              >
                {/* DEPOIS (base layer) */}
                <img
                  src={current.afterImage}
                  alt={`${current.title} - Depois`}
                  width={960}
                  height={600}
                  decoding="sync"
                  draggable={false}
                  style={current.afterPos ? { objectPosition: current.afterPos } : undefined}
                  className="h-full w-full object-cover"
                />

                {/* ANTES (clipped overlay) */}
                <img
                  src={current.beforeImage}
                  alt={`${current.title} - Antes`}
                  width={960}
                  height={600}
                  decoding="sync"
                  draggable={false}
                  style={{
                    clipPath: `inset(0px ${100 - percent}% 0px 0px)`,
                    ...(current.beforePos ? { objectPosition: current.beforePos } : {}),
                  }}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {/* Badges */}
                <span className="pointer-events-none absolute left-3.5 top-3.5 rounded bg-black/75 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#D1C0A6] backdrop-blur-sm">
                  ANTES
                </span>
                <span className="pointer-events-none absolute right-3.5 top-3.5 rounded bg-black/75 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#F5F1EA] backdrop-blur-sm">
                  DEPOIS
                </span>

                {/* Vertical Divider & Handle */}
                <div
                  aria-hidden="true"
                  style={{ left: `${percent}%` }}
                  className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#F5F1EA]/90 shadow-[0_0_12px_rgba(0,0,0,0.9)]"
                >
                  <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F1EA]/70 bg-[#FCBA25] text-black shadow-[0_4px_20px_rgba(252,186,37,0.65)]">
                    <MoveHorizontal className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-2 border-t border-[#241E11] bg-[#0B0906] px-4 py-2.5 text-[11px] sm:flex-row sm:items-center">
                <span className="text-[#A89F95]">
                  Arraste a alça horizontalmente para comparar o resultado no mesmo ponto.
                </span>
                <span className="font-[family-name:var(--font-mono)] tabular-nums text-[#D1C0A6]">
                  ANTES {percent}% · DEPOIS {100 - percent}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
