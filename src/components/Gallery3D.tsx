import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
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
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [expandAnimMode, setExpandAnimMode] = useState<'expand' | 'swap'>('expand');
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const dragStartX = useRef<number | null>(null);
  const wasDragged = useRef(false);
  const swapTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const total = slides.length;

  const goTo = (index: number) => {
    setActiveIndex(((index % total) + total) % total);
  };

  // Auto-play carousel when not expanded, not hovered, and not dragging
  useEffect(() => {
    if (expanded || isHovered || isDragging || total <= 1) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActiveIndex((prev) => (prev + 1) % total);
      }
    }, 3800);
    return () => window.clearInterval(timer);
  }, [expanded, isHovered, isDragging, total]);

  const closeExpanded = () => {
    if (!expanded || isClosing) return;
    setIsClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setExpanded(false);
      setIsClosing(false);
    }, 340);
  };

  // Escape key collapses expanded view back to carousel
  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeExpanded();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded, isClosing]);

  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (expanded) return;
    dragStartX.current = e.clientX;
    wasDragged.current = false;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || expanded) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 6) {
      if (!wasDragged.current) {
        wasDragged.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      setDragOffset(Math.max(-220, Math.min(220, dx)));
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (Math.abs(dx) > 45) {
      goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const openExpandedAt = (idx: number) => {
    if (wasDragged.current) {
      wasDragged.current = false;
      return;
    }
    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setIsClosing(false);
    setOutgoingIndex(null);
    setExpandAnimMode('expand');
    goTo(idx);
    setExpanded(true);
  };

  const swapExpandedTo = (idx: number) => {
    if (isClosing) return;
    const normalized = ((idx % total) + total) % total;
    if (normalized === activeIndex) return;
    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    setOutgoingIndex(activeIndex);
    setExpandAnimMode('swap');
    setActiveIndex(normalized);
    swapTimerRef.current = window.setTimeout(() => {
      setOutgoingIndex(null);
    }, 460);
  };

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const activeSlide = slides[activeIndex] || slides[0];
  const outgoingSlide = outgoingIndex !== null ? slides[outgoingIndex] : null;
  const otherSlides = slides
    .map((slide, idx) => ({ slide, idx }))
    .filter(({ idx }) => idx !== activeIndex);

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
            {expanded
              ? 'Clique em outra foto abaixo para trocar ou recolha para voltar ao carrossel.'
              : 'Puxe com o mouse para navegar ou clique em qualquer foto para expandir.'}
          </p>
        </Reveal>

        {!expanded ? (
          /* 3D Perspective Auto-Playing Draggable Carousel */
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className={`g30-carousel-in relative mt-8 h-[280px] select-none touch-pan-y sm:mt-10 sm:h-[420px] lg:h-[440px] ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ perspective: '1300px' }}
          >
            <div className="relative flex h-full w-full items-center justify-center">
              {slides.map((slide, idx) => {
                const offset = getOffset(idx);
                const abs = Math.abs(offset);
                const isVisible = abs <= 2;
                const isActive = offset === 0;

                let translateX = offset * (isCompact ? 175 : 330) + dragOffset * 0.65;
                let scale = 1;
                let rotateY = 0;
                let opacity = 1;

                if (abs === 1) {
                  scale = 0.83;
                  rotateY = offset < 0 ? 28 : -28;
                  opacity = 0.55;
                } else if (abs === 2) {
                  translateX = offset * (isCompact ? 155 : 280) + dragOffset * 0.5;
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
                    onClick={() => openExpandedAt(idx)}
                    style={{
                      transform: `translate3d(${translateX}px, 0, 0) scale(${scale}) rotateY(${rotateY}deg)`,
                      opacity: isVisible ? opacity : 0,
                      zIndex: 20 - abs,
                      pointerEvents: isVisible ? 'auto' : 'none',
                    }}
                    className={`group absolute w-[84vw] max-w-[520px] aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border active:scale-[0.97] ${
                      isDragging
                        ? 'transition-none'
                        : 'transition-all duration-500 ease-out'
                    } ${
                      isActive
                        ? 'border-[#D1C0A6]/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)]'
                        : 'border-[#2B1718] shadow-xl'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      width={960}
                      height={720}
                      loading="lazy"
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
        ) : (
          /* Expanded In-Section Showcase + Smaller Thumbnails Below */
          <div className="mt-8 space-y-4 sm:mt-10 sm:space-y-5">
            <div
              className={`relative aspect-[16/10] w-full max-h-[580px] overflow-hidden rounded-2xl border border-[#FCBA25]/45 bg-[#090806] shadow-[0_28px_80px_rgba(0,0,0,0.9)] ${
                isClosing
                  ? 'g30-gallery-collapse'
                  : expandAnimMode === 'expand'
                    ? 'g30-gallery-expand'
                    : ''
              }`}
            >
              {/* Outgoing image animating out */}
              {outgoingSlide && outgoingSlide.id !== activeSlide.id && (
                <div
                  key={`out-${outgoingSlide.id}`}
                  className="g30-gallery-out pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <img
                    src={outgoingSlide.image}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-contain"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />
                </div>
              )}

              {/* Incoming / active image animating in */}
              <div
                key={`in-${activeSlide.id}`}
                className={`absolute inset-0 flex items-center justify-center ${
                  expandAnimMode === 'swap' ? 'g30-gallery-swap' : ''
                }`}
              >
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  className="h-full w-full object-contain"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />
              </div>

              <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-5">
                <span className="rounded-full border border-[#FCBA25]/35 bg-black/70 px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[#FCBA25] backdrop-blur-sm">
                  {activeSlide.code}
                </span>

                <button
                  type="button"
                  onClick={closeExpanded}
                  aria-label="Voltar ao carrossel"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3A2B0A] bg-black/75 px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.14em] text-[#F5F1EA] backdrop-blur-sm transition-colors hover:border-[#FCBA25] hover:text-[#FCBA25]"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  Recolher
                </button>
              </div>

              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => swapExpandedTo(activeIndex - 1)}
                className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#3A2B0A] bg-black/70 text-[#F5F1EA] backdrop-blur-sm transition-colors hover:border-[#FCBA25] hover:text-[#FCBA25] sm:left-5"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => swapExpandedTo(activeIndex + 1)}
                className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#3A2B0A] bg-black/70 text-[#F5F1EA] backdrop-blur-sm transition-colors hover:border-[#FCBA25] hover:text-[#FCBA25] sm:right-5"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 sm:inset-x-6 sm:bottom-6">
                <p className="font-[family-name:var(--font-display)] text-lg tracking-wide text-[#F5F1EA] sm:text-2xl">
                  {activeSlide.title}
                </p>
                {activeSlide.subtitle && (
                  <p className="mt-1 text-xs text-[#D1C0A6] sm:text-sm">
                    {activeSlide.subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Other photos moved below as smaller thumbnails */}
            <div
              className={`grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-7 md:gap-3 ${
                isClosing ? 'g30-thumbs-collapse' : 'g30-gallery-thumbs'
              }`}
            >
              {otherSlides.map(({ slide, idx }) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => swapExpandedTo(idx)}
                  className={`group relative aspect-[4/3] overflow-hidden rounded-lg border border-[#2B200B] bg-[#0D0B07] text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FCBA25]/70 active:scale-[0.95] ${
                    idx === outgoingIndex ? 'g30-thumb-pop' : ''
                  }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <span className="pointer-events-none absolute left-2 top-1.5 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.14em] text-[#D1C0A6]/90">
                    {slide.code}
                  </span>
                  <p className="pointer-events-none absolute inset-x-2 bottom-1.5 truncate font-[family-name:var(--font-display)] text-[10px] text-[#F5F1EA] sm:text-[11px]">
                    {slide.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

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
                    onClick={() => (expanded ? swapExpandedTo(idx) : goTo(idx))}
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
                onClick={() =>
                  expanded ? swapExpandedTo(activeIndex - 1) : goTo(activeIndex - 1)
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2C191A] bg-[#0D0B07] text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() =>
                  expanded ? swapExpandedTo(activeIndex + 1) : goTo(activeIndex + 1)
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2C191A] bg-[#0D0B07] text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
