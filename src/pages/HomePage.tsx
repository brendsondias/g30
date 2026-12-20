import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  MapPin,
  Navigation,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  CARPLAY_PATHS,
  FAQS,
  GOOGLE_REVIEWS,
  HOW_IT_WORKS_STEPS,
  PARTNER_BRANDS,
  SERVICES,
  STUDIO_ADDRESS,
  WHATSAPP_URL,
} from '../data/siteData';
import {
  fetchSiteContentFromServer,
  loadSiteContent,
  type SiteContentConfig,
} from '../data/siteContentStore';
const HeroEmblem3D = lazy(() =>
  import('../components/HeroEmblem3D').then((m) => ({ default: m.HeroEmblem3D }))
);
import { Gallery3D } from '../components/Gallery3D';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { BorderBeam } from '../components/BorderBeam';
import { AuroraBg } from '../components/AuroraBg';
import { Reveal } from '../components/Reveal';
import type { AppRoute } from '../components/Header';

interface HomePageProps {
  onNavigate: (route: AppRoute, serviceId?: string) => void;
}

const FEATURED_SERVICES = SERVICES.filter((s) => s.featuredHome);

const DIFFERENTIALS = [
  {
    icon: Truck,
    title: 'Leva e traz',
    desc: 'Deixe na Setor Bueno ou peça para buscarmos e devolvermos pronto.',
  },
  {
    icon: CreditCard,
    title: 'Até 6x no cartão',
    desc: 'Facilidade no crédito, débito ou Pix para qualquer projeto.',
  },
  {
    icon: Sparkles,
    title: 'Estúdio próprio',
    desc: 'Ambiente fechado e climatizado para PPF e Window Blue®.',
  },
  {
    icon: ShieldCheck,
    title: 'Cobrimos a oferta',
    desc: 'Achou oferta anunciada menor? Fale com nosso consultor.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [content, setContent] = useState<SiteContentConfig>(() => loadSiteContent());
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [showEmblem3D, setShowEmblem3D] = useState(false);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    fetchSiteContentFromServer().then((serverCfg) => {
      if (serverCfg) setContent(serverCfg);
    });
  }, []);

  useEffect(() => {
    if (showEmblem3D) return;
    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      setShowEmblem3D(true);
    };
    const timer = window.setTimeout(activate, 2800);
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, activate, { once: true, passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, activate));
    };
  }, [showEmblem3D]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveStep(idx);
          }
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(STUDIO_ADDRESS.copyText);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2200);
  };

  const scrollToProjects = () => {
    document.getElementById('projetos-estadio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const stepPercent = Math.round(((activeStep + 1) / HOW_IT_WORKS_STEPS.length) * 100);

  return (
    <div>
      {/* 0. HERO */}
      <section className="relative flex min-h-dvh flex-col justify-center overflow-hidden bg-black pb-10 pt-24 sm:pb-16 sm:pt-28">
        {/* Background photo */}
        <img
          src={content.heroImage}
          alt="Veículo no estúdio G30 Estética Automotiva"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[72%_46%] opacity-40 brightness-[0.68] contrast-[1.22] saturate-[0.72]"
        />

        {/* Dual SVG Hexagonal Grid Patterns */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        >
          <defs>
            <pattern id="junin-hex-grid-1" width="56" height="97" patternUnits="userSpaceOnUse">
              <path
                d="M28 0 L56 16.17 L56 48.5 L28 64.67 L0 48.5 L0 16.17 Z M28 64.67 L28 97"
                fill="none"
                stroke="rgba(245,241,234,0.09)"
                strokeWidth="0.75"
              />
            </pattern>
            <pattern id="junin-hex-grid-2" width="112" height="194" patternUnits="userSpaceOnUse">
              <path
                d="M56 0 L112 32.33 L112 97 L56 129.33 L0 97 L0 32.33 Z"
                fill="none"
                stroke="rgba(252,186,37,0.16)"
                strokeWidth="0.9"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#junin-hex-grid-1)" />
          <rect width="100%" height="100%" fill="url(#junin-hex-grid-2)" />
        </svg>

        {/* Vignette & Gold Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_48%,rgba(252,186,37,0.16),transparent_48%),linear-gradient(90deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.68)_52%,rgba(0,0,0,0.52)_100%),linear-gradient(to_top,rgba(0,0,0,0.95)_0%,transparent_28%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#3A2B0A] bg-[#141007]/85 px-3.5 py-1.5 backdrop-blur-sm">
                <span className="inline-flex items-center gap-1 text-[#FCBA25]">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold">
                    {content.heroRatingBadge}
                  </span>
                </span>
                <span className="text-[#A89F95]">·</span>
                <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-[#D1C0A6]">
                  {content.heroLocationBadge}
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-3xl leading-[1.08] text-[#F5F1EA] sm:text-5xl lg:text-[3.15rem]">
                {content.heroTitleStart}{' '}
                <span className="text-[#FCBA25]">{content.heroTitleHighlight}</span>{' '}
                {content.heroTitleEnd}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[#D1C0A6]/85 sm:text-base">
                {content.heroSubtitle}
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/agendar')}
                  className="shiny-cta w-full justify-center px-6 py-3 text-sm font-semibold sm:w-auto"
                >
                  <span className="shiny-cta-label">Montar orçamento →</span>
                </button>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="shiny-cta shiny-cta--obsidian w-full justify-center px-6 py-3 text-sm font-semibold sm:w-auto"
                >
                  <span className="shiny-cta-label">Chamar no WhatsApp</span>
                </a>
              </div>

              {/* 4 Differentials Mini-Strip */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
                {DIFFERENTIALS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-[#2A2009]/80 bg-[#0C0A06]/85 p-3 backdrop-blur-sm"
                    >
                      <Icon className="h-4 w-4 text-[#FCBA25]" />
                      <p className="mt-1.5 text-xs font-semibold text-[#F5F1EA]">{item.title}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#A89F95]">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 3D Emblem */}
            <div
              className="flex justify-center lg:col-span-5 lg:justify-end"
              onMouseEnter={() => setShowEmblem3D(true)}
            >
              {(() => {
                const staticFallback = (
                  <div className="relative flex flex-col items-center justify-center">
                    <div className="relative flex h-[220px] w-[220px] items-center justify-center sm:h-[310px] sm:w-[310px] lg:h-[365px] lg:w-[365px]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 360 360"
                        className="g30-hex-led-pulse pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <polygon
                          points="180,14 324,97 324,263 180,346 36,263 36,97"
                          fill="none"
                          stroke="rgba(245,241,234,0.2)"
                          strokeWidth="1"
                        />
                      </svg>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 360 360"
                        className="g30-hex-led-pulse-alt pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <polygon
                          points="180,34 306,107 306,253 180,326 54,253 54,107"
                          fill="none"
                          stroke="rgba(252,186,37,0.48)"
                          strokeWidth="1"
                        />
                      </svg>
                      <div className="relative z-10 flex h-[78%] w-[78%] flex-col items-center justify-center rounded-full border-[5px] border-[#b7b7bc] bg-[radial-gradient(circle_at_50%_42%,#1e1a12_0%,#0c0b09_65%,#050505_100%)] shadow-[0_0_40px_rgba(252,186,37,0.16)]">
                        <div className="flex h-[90%] w-[90%] flex-col items-center justify-center rounded-full border-2 border-[#FCBA25]/55 px-3 text-center">
                          <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.2em] text-[#D1C0A6] sm:text-[11px]">
                            ESTÉTICA AUTOMOTIVA
                          </span>
                          <span className="mt-1 font-[family-name:var(--font-display)] text-4xl font-black tracking-tight text-[#FCBA25] sm:text-6xl">
                            G30
                          </span>
                          <span className="mt-1 font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.24em] text-[#F5F1EA] sm:text-xs">
                            SETOR BUENO
                          </span>
                          <span className="mt-1.5 font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.18em] text-[#A89F95] sm:text-[9px]">
                            • AUTORIDADE • GOIÂNIA •
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.22em] text-[#A89F95]">
                      Arraste ou toque para girar em 3D
                    </p>
                  </div>
                );

                if (!showEmblem3D) return staticFallback;

                return (
                  <Suspense fallback={staticFallback}>
                    <HeroEmblem3D />
                  </Suspense>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <button
          type="button"
          onClick={scrollToProjects}
          className="relative z-10 mt-8 self-center font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.24em] text-[#A89F95] transition-colors hover:text-[#FCBA25] lg:absolute lg:bottom-5 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2"
        >
          VER PROJETOS ↓
        </button>
      </section>

      {/* 1. 3D PERSPECTIVE GALLERY */}
      <Gallery3D
        eyebrow={content.galleryEyebrow}
        title={content.galleryTitle}
        slides={content.gallerySlides}
      />

      {/* 2. MAIN SERVICES */}
      <section
        id="servicos-principais"
        className="relative border-t border-[#241C0A] bg-black py-12 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FCBA25]">
                {content.servicesEyebrow}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl leading-tight text-[#F5F1EA] sm:text-4xl">
                {content.servicesTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#A89F95]">
                {content.servicesSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/servicos')}
              className="shiny-cta shiny-cta--obsidian self-start px-5 py-2.5 text-xs font-semibold lg:self-auto"
            >
              <span className="shiny-cta-label">Ver todos os 12 serviços →</span>
            </button>
          </Reveal>

          {/* 4 Cards (2x2 grid on desktop, clean vertical stack on mobile) */}
          <div className="mt-8 grid grid-cols-1 gap-3.5 sm:mt-10 sm:gap-4 md:grid-cols-2">
            {FEATURED_SERVICES.map((srv, idx) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => onNavigate('/servicos', srv.id)}
                className="group flex flex-col justify-between rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-5 text-left transition-all duration-300 hover:border-[#FCBA25]/65 hover:bg-[#141008] sm:p-6"
              >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                        0{idx + 1} · {srv.duration}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FCBA25] opacity-75 transition-opacity group-hover:opacity-100" />
                    </div>
                    <h3 className="mt-3 font-[family-name:var(--font-display)] text-lg text-[#F5F1EA] sm:text-xl">
                      {srv.name}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-[#F5F1EA]/90">{srv.shortDesc}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#A89F95] sm:text-sm">
                      {srv.fullDesc}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#241E11] pt-4 text-xs text-[#D1C0A6] transition-colors group-hover:text-[#F5F1EA]">
                    <span>Ver etapas e o que está incluso</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FCBA25]" />
                  </div>
                </button>
            ))}
          </div>

          {/* Full-width Featured Catalog Banner */}
          <Reveal zoom className="mt-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#4A3810] bg-gradient-to-br from-[#241B08] via-[#141007] to-[#0B0905] p-6 sm:p-9">
              <BorderBeam durationSec={8} />
              <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl space-y-3">
                  <div className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.18em] text-[#D1C0A6]">
                    <span className="h-2 w-2 rounded-full bg-[#FCBA25]" />
                    <span>Catálogo completo · 12 soluções automotivas e residenciais</span>
                  </div>
                  <h3 className="font-[family-name:var(--font-display)] text-xl leading-snug text-[#F5F1EA] sm:text-2xl">
                    {content.catalogTitle}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#D1C0A6]/85 sm:text-sm">
                    {content.catalogSubtitle}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2.5 lg:items-end">
                  <button
                    type="button"
                    onClick={() => onNavigate('/servicos')}
                    className="shiny-cta px-6 py-3 text-xs font-semibold sm:text-sm"
                  >
                    <span className="shiny-cta-label">Abrir catálogo de serviços →</span>
                  </button>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A89F95]">
                    Parcelamento em até 6x · Leva e traz
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2.5 MULTIMÍDIA & CARPLAY (3 CAMINHOS) + MARCAS */}
      <section className="relative border-t border-[#241C0A] bg-[#070604] py-12 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FCBA25]">
                <Smartphone className="h-3.5 w-3.5" />
                <span>{content.carplayEyebrow}</span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl leading-tight text-[#F5F1EA] sm:text-4xl">
                {content.carplayTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#A89F95]">
                {content.carplaySubtitle}
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {CARPLAY_PATHS.map((path) => (
              <div
                key={path.id}
                className="flex flex-col justify-between rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-6 transition-colors hover:border-[#FCBA25]/55"
              >
                <div>
                  <span className="inline-block rounded-full border border-[#3A2B0A] bg-[#161107] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#FCBA25]">
                    {path.badge}
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg text-[#F5F1EA]">
                    {path.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A89F95] sm:text-sm">
                    {path.desc}
                  </p>
                </div>

                <a
                  href={buildWhatsAppUrl(path.waMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="shiny-cta shiny-cta--obsidian mt-6 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
                >
                  <span className="shiny-cta-label">{path.cta} →</span>
                </a>
              </div>
            ))}
          </div>

          {/* Partner Brands Marquee */}
          <div className="mt-14 rounded-2xl border border-[#261E0C] bg-[#0B0906] px-4 py-5 sm:px-6">
            <p className="text-center font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.22em] text-[#A89F95]">
              Marcas oficiais que trabalhamos na Setor Bueno
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
              {PARTNER_BRANDS.map((brand) => (
                <span
                  key={brand}
                  className="font-[family-name:var(--font-display)] text-xs tracking-[0.08em] text-[#D1C0A6]/75 transition-colors hover:text-[#FCBA25] sm:text-sm"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. BEFORE & AFTER INTERACTIVE COMPARATOR */}
      <BeforeAfterSlider
        eyebrow={content.beforeAfterEyebrow}
        title={content.beforeAfterTitle}
        items={content.beforeAfterItems}
      />

      {/* 4. HOW IT WORKS */}
      <section
        id="como-funciona-heading"
        className="relative border-t border-[#241C0A] bg-black py-12 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Left */}
            <div className="lg:col-span-5">
              <div className="space-y-5 lg:sticky lg:top-28">
                <div className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#D1C0A6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FCBA25]" />
                  <span>COMO FUNCIONA</span>
                </div>

                <h2 className="font-[family-name:var(--font-display)] text-2xl leading-tight text-[#F5F1EA] sm:text-4xl">
                  Do orçamento à entrega sem surpresas.
                </h2>

                <p className="text-sm leading-relaxed text-[#A89F95]">
                  Cada etapa do atendimento na G30 é transparente — do Leva e Traz em Goiânia
                  ao acompanhamento no box e certificado de garantia.
                </p>

                {/* Live Step Progress */}
                <div className="rounded-xl border border-[#2C220D] bg-[#0D0B07] p-4">
                  <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-[#D1C0A6]">
                    <span>
                      ETAPA 0{activeStep + 1} DE 03 · {stepPercent}%
                    </span>
                    <span className="text-[#FCBA25]">{HOW_IT_WORKS_STEPS[activeStep].tag}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {HOW_IT_WORKS_STEPS.map((st, idx) => (
                      <div
                        key={st.num}
                        className={`h-1 rounded-full transition-colors duration-300 ${
                          idx <= activeStep ? 'bg-[#FCBA25]' : 'bg-[#261E0C]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#F5F1EA]">
                    {HOW_IT_WORKS_STEPS[activeStep].title}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Glowing Timeline */}
            <div className="relative pl-8 sm:pl-10 lg:col-span-7">
              <div
                aria-hidden="true"
                className="absolute bottom-6 left-3 top-4 w-[2px] bg-gradient-to-b from-[#FCBA25]/80 via-[#FCBA25] to-[#FFE08A]/30 sm:left-4"
              />

              <div className="space-y-6">
                {HOW_IT_WORKS_STEPS.map((step, idx) => {
                  const isCurrent = idx === activeStep;
                  return (
                    <div
                      key={step.num}
                      ref={(el) => {
                        stepRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => setActiveStep(idx)}
                      className={`relative rounded-2xl border p-4 transition-all duration-300 sm:p-6 ${
                        isCurrent
                          ? 'border-[#FCBA25]/70 bg-[#141007] shadow-[0_12px_36px_rgba(252,186,37,0.1)]'
                          : 'border-[#2C220D] bg-[#0D0B07]'
                      }`}
                    >
                      {/* Glowing Dot */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[27px] top-7 flex h-4 w-4 items-center justify-center rounded-full border sm:-left-[31px] ${
                          isCurrent
                            ? 'border-[#FFE08A] bg-[#FCBA25] shadow-[0_0_16px_#FCBA25]'
                            : 'border-[#4A3B17] bg-[#1C1609]'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-black" />
                      </span>

                      <div className="flex items-center justify-between">
                        <span className="font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA]">
                          {step.num}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[#FCBA25]">
                          {step.tag}
                        </span>
                      </div>

                      <h3 className="mt-4 text-base font-semibold text-[#F5F1EA] sm:text-lg">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#A89F95]">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. GOOGLE REVIEWS */}
      <section className="relative overflow-hidden border-t border-[#241C0A] bg-[#080705] py-12 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FCBA25]">
              Avaliações
            </p>
            <div className="mt-4 flex flex-col justify-between gap-5 rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-4 sm:p-6 lg:flex-row lg:items-center lg:gap-6">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-[family-name:var(--font-display)] text-3xl text-[#F5F1EA] sm:text-4xl">
                    {content.reviewsRating}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#A89F95]">
                    / 5,0
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[#FCBA25]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-[#F5F1EA]">{content.reviewsCountText}</p>
                  <p className="text-[11px] text-[#A89F95]">{content.reviewsLocationText}</p>
                </div>

                <div className="hidden h-10 w-px bg-[#2C220D] sm:block" />

                <div className="max-w-md space-y-1">
                  <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A89F95]">
                    Pontos mais elogiados pelos clientes
                  </p>
                  <p className="text-xs leading-relaxed text-[#F5F1EA]/90">
                    {content.reviewsHighlights}
                  </p>
                </div>
              </div>

              <a
                href={STUDIO_ADDRESS.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="shiny-cta shiny-cta--obsidian shrink-0 self-start px-5 py-2.5 text-xs font-semibold lg:self-auto"
              >
                <span className="shiny-cta-label">Ler avaliações no Google ↗</span>
              </a>
            </div>
          </Reveal>
        </div>

        {/* Infinite Marquee */}
        <div className="marquee-group mt-8 overflow-hidden">
          <div
            className="animate-marquee flex w-max gap-4 px-4"
            style={{ '--marquee-duration': '52s' } as React.CSSProperties}
          >
            {[...GOOGLE_REVIEWS, ...GOOGLE_REVIEWS].map((rev, idx) => (
              <article
                key={`${rev.id}-${idx}`}
                className="flex w-[280px] shrink-0 flex-col justify-between rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-4 sm:w-[370px] sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#3A2B0A] bg-[#1C1609] font-[family-name:var(--font-mono)] text-xs font-semibold text-[#FCBA25]">
                        {rev.initials}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#F5F1EA]">{rev.name}</p>
                        <p className="text-[11px] text-[#A89F95]">{rev.meta}</p>
                      </div>
                    </div>

                    {/* Google G */}
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0 text-[#A89F95]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                    </svg>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-[#FCBA25]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                      {rev.timeAgo}
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#F5F1EA]/90">{rev.text}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#241E11] pt-3 font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                  <span>Avaliação no Google</span>
                  <span>G30 Estética Automotiva</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TRACKING CTA BANNER */}
      <section className="relative border-t border-[#5C430E] bg-gradient-to-r from-[#2D2108] via-[#3A2B0A] to-[#261C06] py-10 sm:py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl leading-tight text-[#F5F1EA] sm:text-3xl">
              {content.trackingTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#F5F1EA]/85">
              {content.trackingSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/acompanhar')}
            className="shiny-cta shrink-0 self-start px-6 py-3 text-xs font-semibold sm:text-sm lg:self-auto"
          >
            <span className="shiny-cta-label">Acompanhar serviço no box →</span>
          </button>
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section className="relative border-t border-[#241C0A] bg-black py-12 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FCBA25]">
              Perguntas frequentes
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA] sm:text-4xl">
              Dúvidas antes de agendar.
            </h2>
          </Reveal>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#FCBA25]/60 bg-[#141007]'
                      : 'border-[#2C220D] bg-[#0D0B07]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-[#F5F1EA] sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#D1C0A6] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#FCBA25]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#241E11] px-5 pb-5 pt-3 text-sm leading-relaxed text-[#A89F95]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. HOURS & LOCATION */}
      <section
        id="horarios-e-local"
        className="relative border-t border-[#241C0A] bg-[#070604] py-12 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA] sm:text-4xl">
                {content.locationTitle}
              </h2>
              <p className="text-sm text-[#A89F95]">
                {content.locationSubtitle}
              </p>
            </div>
            <span className="self-start rounded-full border border-[#33270B] bg-[#0D0B07] px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25] md:self-auto">
              Goiânia - GO
            </span>
          </Reveal>

          <div className="relative mt-10 overflow-hidden rounded-2xl border border-[#33270B] bg-[#0B0905]">
            <AuroraBg />
            <BorderBeam durationSec={11} />

            <div className="relative z-10 grid grid-cols-1 divide-y divide-[#261E0C] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* Hours */}
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F1EA]">
                    <Clock className="h-4 w-4 text-[#FCBA25]" />
                    <span>Horário de funcionamento</span>
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#A89F95]">
                    Seg a Sáb
                  </span>
                </div>

                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-[#FCBA25]/40 bg-[#231A07]/75 px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold text-[#F5F1EA]">
                        Segunda a sexta <span className="text-[#FCBA25]">· Aberto</span>
                      </p>
                      <p className="text-[11px] text-[#A89F95]">
                        Atendimento presencial e Leva e Traz
                      </p>
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#F5F1EA]">
                      08:00–19:00
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#241E11] bg-black/45 px-4 py-3">
                    <span className="text-xs font-semibold text-[#F5F1EA]">Sábado</span>
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
                      08:00–13:00
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#241E11] bg-black/30 px-4 py-3">
                    <span className="text-xs text-[#A89F95]">Domingo</span>
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#A89F95]">
                      Fechado
                    </span>
                  </div>
                </div>

                <p className="mt-5 text-xs leading-relaxed text-[#A89F95]">
                  Avaliação técnica presencial sem compromisso. Parcelamos em até 6x no cartão,
                  débito ou Pix.
                </p>
              </div>

              {/* Location */}
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F1EA]">
                      <MapPin className="h-4 w-4 text-[#FCBA25]" />
                      <span>Localização da loja</span>
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#A89F95]">
                      Setor Bueno · GO
                    </span>
                  </div>

                  <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#2C220D] bg-black/75 p-4 sm:flex-row sm:gap-4 sm:p-5">
                    <div>
                      <p className="font-[family-name:var(--font-display)] text-lg text-[#F5F1EA]">
                        {content.addressShort}
                      </p>
                      <p className="mt-1 text-xs text-[#F5F1EA]/90">{content.addressFull}</p>
                      <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#A89F95]">
                        {content.addressCep}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#3A2B0A] bg-[#141007] px-3 py-1.5 text-xs text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
                    >
                      {copiedAddr ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#FCBA25]" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Dark + Orange/Amber Interactive Mini Map */}
                  <a
                    href={STUDIO_ADDRESS.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Abrir localização da G30 Estética Automotiva no Google Maps"
                    className="group relative mt-4 block h-44 w-full overflow-hidden rounded-xl border border-[#3A2B0A] bg-[#080705] transition-colors hover:border-[#FCBA25]/70 sm:h-48"
                  >
                    <svg
                      viewBox="0 0 480 220"
                      className="h-full w-full object-cover"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient id="g30-map-glow" cx="52%" cy="48%" r="48%">
                          <stop offset="0%" stopColor="#F97316" stopOpacity="0.24" />
                          <stop offset="55%" stopColor="#FCBA25" stopOpacity="0.08" />
                          <stop offset="100%" stopColor="#080705" stopOpacity="0" />
                        </radialGradient>
                        <pattern id="g30-city-blocks" width="44" height="36" patternUnits="userSpaceOnUse">
                          <rect
                            x="4"
                            y="4"
                            width="36"
                            height="28"
                            rx="3"
                            fill="#110E08"
                            stroke="rgba(252,186,37,0.09)"
                            strokeWidth="1"
                          />
                        </pattern>
                      </defs>

                      <rect width="480" height="220" fill="#080705" />
                      <rect width="480" height="220" fill="url(#g30-city-blocks)" />
                      <rect width="480" height="220" fill="url(#g30-map-glow)" />

                      {/* Secondary streets */}
                      <g stroke="rgba(252,186,37,0.22)" strokeWidth="1.5" fill="none">
                        <path d="M 0 44 L 480 54" />
                        <path d="M 0 162 L 480 172" />
                        <path d="M 96 0 L 82 220" />
                        <path d="M 382 0 L 398 220" />
                        <path d="M 185 0 L 172 220" />
                      </g>

                      {/* Park area (Parque Vaca Brava) */}
                      <rect
                        x="306"
                        y="114"
                        width="72"
                        height="44"
                        rx="8"
                        fill="rgba(249,115,22,0.12)"
                        stroke="rgba(252,186,37,0.35)"
                        strokeWidth="1.2"
                      />
                      <text
                        x="342"
                        y="140"
                        textAnchor="middle"
                        fill="#D1C0A6"
                        fontSize="8.5"
                        fontFamily="monospace"
                        opacity="0.85"
                      >
                        Vaca Brava
                      </text>

                      {/* Main Avenues in Orange/Amber */}
                      <path
                        d="M 0 112 Q 210 100 480 118"
                        stroke="#F97316"
                        strokeWidth="4.5"
                        strokeOpacity="0.8"
                        fill="none"
                      />
                      <path
                        d="M 244 0 L 236 220"
                        stroke="#FCBA25"
                        strokeWidth="3.5"
                        strokeOpacity="0.75"
                        fill="none"
                      />

                      {/* Street Labels */}
                      <rect x="34" y="96" width="66" height="15" rx="4" fill="#0B0905" fillOpacity="0.9" />
                      <text x="67" y="106.5" textAnchor="middle" fill="#FCBA25" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                        Av. T-10
                      </text>

                      <rect x="246" y="24" width="58" height="15" rx="4" fill="#0B0905" fillOpacity="0.9" />
                      <text x="275" y="34.5" textAnchor="middle" fill="#FDBA74" fontSize="8" fontFamily="monospace">
                        Av. T-9
                      </text>

                      {/* Pulsing Location Pin at Av. T-10, 1480 */}
                      <circle cx="240" cy="107" r="24" fill="#F97316" fillOpacity="0.18" />
                      <circle cx="240" cy="107" r="14" fill="#FCBA25" fillOpacity="0.3" />
                      <circle cx="240" cy="107" r="6.5" fill="#FCBA25" stroke="#080705" strokeWidth="2.5" />
                    </svg>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 via-black/45 to-transparent px-3 pb-2.5 pt-6">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FCBA25]/55 bg-black/85 px-2.5 py-1 backdrop-blur-md">
                        <span className="h-2 w-2 rounded-full bg-[#F97316] shadow-[0_0_8px_#F97316]" />
                        <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#F5F1EA]">
                          G30 · Av. T-10, 1480
                          <span className="hidden sm:inline"> · Setor Bueno</span>
                        </span>
                      </div>
                      <span className="rounded-full border border-[#3A2B0A] bg-black/85 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25] group-hover:border-[#FCBA25]">
                        Abrir mapa ↗
                      </span>
                    </div>
                  </a>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <a
                    href={STUDIO_ADDRESS.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shiny-cta inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
                  >
                    <span className="shiny-cta-label inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      Google Maps ↗
                    </span>
                  </a>
                  <a
                    href={STUDIO_ADDRESS.wazeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shiny-cta shiny-cta--obsidian inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
                  >
                    <span className="shiny-cta-label inline-flex items-center gap-1.5">
                      <Navigation className="h-3.5 w-3.5" />
                      Waze ↗
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
