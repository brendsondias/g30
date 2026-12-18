import React, { useState } from 'react';
import { MapPin, Navigation, ArrowUpRight, ArrowUp, Copy, Check, X, Phone } from 'lucide-react';
import { SOCIAL_LINKS, STUDIO_ADDRESS, WHATSAPP_PHONE_DISPLAY, WHATSAPP_URL } from '../data/siteData';
import type { AppRoute } from './Header';
import { JuninLogo } from './JuninLogo';

interface FooterProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const MARQUEE_TEXT =
  'SEU CARRO NAS MÃOS DE QUEM É AUTORIDADE • PELÍCULA PPF • WINDOW BLUE • VITRIFICAÇÃO 3 ANOS • SOM E CARPLAY • LEVA E TRAZ • ATÉ 6X • AV. T-10 · SETOR BUENO · GOIÂNIA';

export const Footer: React.FC<FooterProps> = ({ currentRoute, onNavigate }) => {
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(STUDIO_ADDRESS.copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="relative overflow-hidden border-t border-[#261E0C] bg-black text-[#F5F1EA]">
        {/* Top Marquee Strip */}
        <div className="overflow-hidden border-b border-[#261E0C] bg-[#080705] py-3">
          <div className="animate-g30-marquee flex w-max items-center gap-8 whitespace-nowrap font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#D1C0A6]/85">
            <span>{MARQUEE_TEXT}</span>
            <span className="text-[#FCBA25]">•</span>
            <span>{MARQUEE_TEXT}</span>
            <span className="text-[#FCBA25]">•</span>
          </div>
        </div>

        {/* Subtle 56px grid + gold top glow */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(252,186,37,0.14),transparent_70%)]"
          />

          <div className="relative mx-auto max-w-[1200px] px-4 pb-10 pt-14 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              {/* Brand Col */}
              <div className="space-y-4">
                <JuninLogo size="md" />
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-[0.12em] text-[#FCBA25]">
                  Estética Automotiva Premium · Setor Bueno, Goiânia
                </p>
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#A89F95]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FCBA25]" />
                  <div>
                    <p className="text-[#F5F1EA]">{STUDIO_ADDRESS.short}</p>
                    <p>{STUDIO_ADDRESS.full}</p>
                    <p className="font-[family-name:var(--font-mono)] text-[11px]">{STUDIO_ADDRESS.cep}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#D1C0A6]">
                  <Phone className="h-3.5 w-3.5 text-[#FCBA25]" />
                  <span className="font-[family-name:var(--font-mono)]">{WHATSAPP_PHONE_DISPLAY}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDirectionsOpen(true)}
                  className="shiny-cta shiny-cta--obsidian inline-flex items-center gap-2 px-4 py-2 text-xs font-medium"
                >
                  <span className="shiny-cta-label inline-flex items-center gap-2">
                    <Navigation className="h-3.5 w-3.5 text-[#FCBA25]" />
                    Como chegar
                  </span>
                </button>
              </div>

              {/* Navigation Col */}
              <div className="space-y-3">
                <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.18em] text-[#A89F95]">
                  Navegação
                </p>
                <ul className="space-y-2 text-sm">
                  {[
                    { route: '/' as AppRoute, label: 'Início' },
                    { route: '/servicos' as AppRoute, label: 'Serviços' },
                    { route: '/agendar' as AppRoute, label: 'Agendar' },
                    { route: '/acompanhar' as AppRoute, label: 'Acompanhar' },
                  ].map((link) => {
                    const active = currentRoute === link.route;
                    return (
                      <li key={link.route}>
                        <button
                          type="button"
                          onClick={() => onNavigate(link.route)}
                          className={`inline-flex items-center gap-2 transition-colors ${
                            active
                              ? 'font-semibold text-[#F5F1EA]'
                              : 'text-[#A89F95] hover:text-[#F5F1EA]'
                          }`}
                        >
                          <span>{link.label}</span>
                          {active && <span className="h-[2px] w-3 bg-[#FCBA25]" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Channels Col */}
              <div className="space-y-4">
                <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.18em] text-[#A89F95]">
                  Atendimento e canais
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#2C220D] bg-[#0D0B07] px-3.5 py-2 text-xs text-[#F5F1EA] transition-colors hover:border-[#FCBA25]/60"
                  >
                    <span>{SOCIAL_LINKS.instagramHandle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FCBA25]" />
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#2C220D] bg-[#0D0B07] px-3.5 py-2 text-xs text-[#F5F1EA] transition-colors hover:border-[#25D366]/60"
                  >
                    <span>WhatsApp {WHATSAPP_PHONE_DISPLAY}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#25D366]" />
                  </a>
                  <button
                    type="button"
                    onClick={scrollToTop}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#2C220D] bg-[#0D0B07] px-3.5 py-2 text-xs text-[#D1C0A6] transition-colors hover:border-[#FCBA25]/50 hover:text-[#F5F1EA]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>Voltar ao topo</span>
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/agendar')}
                    className="shiny-cta inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                  >
                    <span className="shiny-cta-label">Pedir orçamento do meu carro →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Legal */}
            <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#261E0C] pt-6 text-xs text-[#A89F95] sm:flex-row sm:items-center">
              <p>© 2026 G30 Estética Automotiva. Todos os direitos reservados.</p>
              <p className="font-[family-name:var(--font-mono)] text-[11px]">
                {SOCIAL_LINKS.instagramHandle} · Setor Bueno, Goiânia - GO
              </p>
            </div>

            {/* Giant Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none mt-6 select-none overflow-hidden text-center"
            >
              <p className="bg-gradient-to-b from-[#33270B]/65 via-[#171206]/40 to-transparent bg-clip-text font-[family-name:var(--font-display)] text-[clamp(2.4rem,9vw,7.25rem)] leading-none tracking-tight text-transparent">
                //G30 ESTÉTICA
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Como chegar Modal */}
      {directionsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Como chegar na G30 Estética Automotiva"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setDirectionsOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setDirectionsOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-[#2C220D] p-1.5 text-[#A89F95] transition-colors hover:text-[#F5F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FCBA25]">
              Setor Bueno · Goiânia - GO
            </p>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl text-[#F5F1EA]">
              Como chegar na G30.
            </h3>
            <div className="mt-4 rounded-xl border border-[#261E0C] bg-black/60 p-4">
              <p className="text-sm font-semibold text-[#F5F1EA]">{STUDIO_ADDRESS.short}</p>
              <p className="mt-1 text-xs text-[#A89F95]">{STUDIO_ADDRESS.full}</p>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#A89F95]">
                {STUDIO_ADDRESS.cep}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#3A2B0A] bg-[#141007] px-3 py-1.5 text-xs text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#FCBA25]" />
                    <span>Copiar endereço</span>
                  </>
                )}
              </button>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                href={STUDIO_ADDRESS.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="shiny-cta inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
              >
                <span className="shiny-cta-label">Google Maps ↗</span>
              </a>
              <a
                href={STUDIO_ADDRESS.wazeUrl}
                target="_blank"
                rel="noreferrer"
                className="shiny-cta shiny-cta--obsidian inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
              >
                <span className="shiny-cta-label">Abrir no Waze ↗</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
