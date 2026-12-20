import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { GALLERY_SLIDES, type GallerySlide } from '../data/siteData';
import { Reveal } from './Reveal';

interface Gallery3DProps {
  eyebrow?: string;
  title?: string;
  slides?: GallerySlide[];
}

export const Gallery3D: React.FC<Gallery3DProps> = ({
  eyebrow,
  title = 'Acabamento que fala por si.',
  slides = GALLERY_SLIDES,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const total = slides.length;

  const goTo = (index: number) => {
    setActiveIndex(((index % total) + total) % total);
  };

  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 40) {
      goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const activeSlide = slides[activeIndex] || slides[0];

  return (
    <section
      id="projetos-estadio"
      className="relative overflow-hidden border-t border-[#241C0A] bg-[#070604] py-12 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            {eyebrow && (
              <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FCBA25]">
                {eyebrow}
              </p>
            )}
            <h2 className="font-[family-name:var(--font-display)] text-2xl leading-tight text-[#F5F1EA] sm:text-4xl">
              {title}
            </h2>
          </div>
          <p className="text-xs text-[#A89F95] sm:text-sm">
            Arraste para navegar ou clique na foto em destaque para ampliar.
          </p>
        </Reveal>

        {/* 3D Perspective Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="relative mt-8 h-[240px] select-none sm:mt-10 sm:h-[380px] lg:h-[420px]"
          style={{ perspective: '1300px' }}
        >
          <div className="relative flex h-full w-full items-center justify-center">
            {slides.map((slide, idx) => {
              const offset = getOffset(idx);
              const abs = Math.abs(offset);
              const isVisible = abs <= 2;
              const isActive = offset === 0;

              let translateX = offset * (isCompact ? 175 : 330);
              let scale = 1;
              let rotateY = 0;
              let opacity = 1;

              if (abs === 1) {
                scale = 0.83;
                rotateY = offset < 0 ? 28 : -28;
                opacity = 0.55;
              } else if (abs === 2) {
                translateX = offset * (isCompact ? 155 : 280);
                scale = 0.67;
                rotateY = offset < 0 ? 64 : -64;
                opacity = 0.2;
              } else if (abs > 2) {
                scale = 0.55;
                opacity = 0;
              }

              return (
                <div
                  key={slide.id}
                  onClick={() => {
                    if (isActive) setLightboxOpen(true);
                    else goTo(idx);
                  }}
                  style={{
                    transform: `translate3d(${translateX}px, 0, 0) scale(${scale}) rotateY(${rotateY}deg)`,
                    opacity: isVisible ? opacity : 0,
                    zIndex: 20 - abs,
                    pointerEvents: isVisible ? 'auto' : 'none',
                  }}
                  className={`group absolute w-[84vw] max-w-[520px] aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border transition-all duration-500 ease-out ${
                    isActive
                      ? 'border-[#D1C0A6]/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)]'
                      : 'border-[#2B1718] shadow-xl'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

                  <span className="pointer-events-none absolute left-3.5 top-3.5 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#D1C0A6]/90">
                    {slide.code}
                  </span>

                  {isActive && (
                    <span className="pointer-events-none absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/65 text-[#F5F1EA] backdrop-blur-sm transition-transform group-hover:scale-105">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  )}

                  <div className="pointer-events-none absolute inset-x-4 bottom-3.5">
                    <p className="font-[family-name:var(--font-display)] text-sm tracking-wide text-[#F5F1EA] sm:text-base">
                      {slide.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Info & Controls */}
        <div className="mt-8 flex flex-col justify-between gap-5 border-t border-[#211314] pt-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
              {activeSlide.code} · {activeSlide.title}
            </p>
            <p className="text-sm text-[#F5F1EA]/90">
              {activeSlide.subtitle || activeSlide.title}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div role="tablist" aria-label="Slides da galeria" className="flex items-center gap-1.5">
              {slides.map((slide, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                    onClick={() => goTo(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      selected
                        ? 'w-6 bg-[#FCBA25]'
                        : 'w-2.5 bg-[#3A2223] hover:bg-[#6E3436]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => goTo(activeIndex - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2C191A] bg-[#0D0B07] text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => goTo(activeIndex + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2C191A] bg-[#0D0B07] text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada"
          className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
                {activeSlide.code} · {activeSlide.title}
              </span>
              <button
                type="button"
                aria-label="Fechar ampliação"
                onClick={() => setLightboxOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3A2B0A] bg-[#0D0B07] text-[#F5F1EA] hover:border-[#FCBA25]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#3A2B0A] bg-[#0D0B07]">
              <img
                src={activeSlide.image}
                alt={activeSlide.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => goTo(activeIndex - 1)}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/65 text-[#F5F1EA] backdrop-blur-sm hover:border-[#FCBA25]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => goTo(activeIndex + 1)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/65 text-[#F5F1EA] backdrop-blur-sm hover:border-[#FCBA25]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-center text-sm text-[#A89F95]">
              {activeSlide.subtitle || activeSlide.title}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
