import React, { useState } from 'react';
import { ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { SERVICES } from '../data/siteData';
import { JuninLogo } from './JuninLogo';

export type AppRoute = '/' | '/servicos' | '/agendar' | '/painel-85' | '/acompanhar';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, serviceId?: string) => void;
}

const NAV_LINKS: { route: AppRoute; label: string; hasDropdown?: boolean }[] = [
  { route: '/', label: 'Início' },
  { route: '/servicos', label: 'Serviços', hasDropdown: true },
  { route: '/agendar', label: 'Agendar' },
  { route: '/acompanhar', label: 'Acompanhar' },
];

const FEATURED_SERVICES = SERVICES.filter((s) => s.featuredHome);

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (route: AppRoute, serviceId?: string) => {
    setDropdownOpen(false);
    setMobileOpen(false);
    onNavigate(route, serviceId);
  };

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-[1060px] pointer-events-auto">
        <div
          onMouseLeave={() => setDropdownOpen(false)}
          className={`relative border border-[#3A2B0A]/85 bg-[#0A0906]/90 backdrop-blur-xl shadow-[0_14px_45px_rgba(0,0,0,0.78)] transition-all duration-300 ${
            dropdownOpen || mobileOpen ? 'rounded-2xl' : 'rounded-[28px]'
          }`}
        >
          {/* Main bar */}
          <div className="flex h-14 items-center justify-between gap-3 px-3 sm:h-[60px] sm:px-4">
            {/* Brand */}
            <button
              type="button"
              onClick={() => handleLinkClick('/')}
              className="rounded-full py-1 pr-2 text-left transition-opacity hover:opacity-90"
            >
              <JuninLogo size="md" />
            </button>

            {/* Desktop nav */}
            <nav aria-label="Navegação principal" className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((item) => {
                const isActive = currentRoute === item.route;
                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.route}
                      onMouseEnter={() => setDropdownOpen(true)}
                      className="relative"
                    >
                      <button
                        type="button"
                        onClick={() => handleLinkClick(item.route)}
                        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'border border-[#FCBA25]/55 bg-[#231A07] text-[#F5F1EA]'
                            : 'text-[#D1C0A6]/85 hover:bg-[#1A1407] hover:text-[#F5F1EA]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            dropdownOpen ? 'rotate-180 text-[#FCBA25]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleLinkClick(item.route)}
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'border border-[#FCBA25]/55 bg-[#231A07] text-[#F5F1EA]'
                        : 'text-[#D1C0A6]/85 hover:bg-[#1A1407] hover:text-[#F5F1EA]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Desktop CTA + Mobile Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleLinkClick('/agendar')}
                className="shiny-cta hidden px-4 py-2 text-xs font-semibold tracking-wide sm:inline-flex"
              >
                <span className="shiny-cta-label">Montar orçamento</span>
              </button>

              <button
                type="button"
                aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-island-drawer"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#3A2B0A] bg-[#141007] text-[#F5F1EA] transition-colors hover:border-[#FCBA25] lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Desktop Mega Dropdown */}
          {dropdownOpen && (
            <div className="hidden border-t border-[#2A2009] px-4 pb-4 pt-3 lg:block">
              <div className="grid grid-cols-2 gap-2.5">
                {FEATURED_SERVICES.map((srv, idx) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => handleLinkClick('/servicos', srv.id)}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-[#2A2009] bg-[#0F0C07] p-3 text-left transition-colors hover:border-[#FCBA25]/60 hover:bg-[#171208]"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25]">
                          0{idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-[#F5F1EA] group-hover:text-white">
                          {srv.name}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-[11px] text-[#A89F95]">{srv.shortDesc}</p>
                    </div>
                    <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A89F95] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FCBA25]" />
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#241C09] pt-2.5 text-[11px]">
                <span className="font-[family-name:var(--font-mono)] text-[#A89F95]">
                  Av. T-10, 1480 · Setor Bueno · Goiânia
                </span>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/servicos')}
                  className="inline-flex items-center gap-1 font-medium text-[#FCBA25] transition-colors hover:text-[#FFE08A]"
                >
                  <span>Ver todos os 12 serviços</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div
              id="mobile-island-drawer"
              className="border-t border-[#2A2009] px-3 pb-4 pt-3 lg:hidden"
            >
              <nav className="flex flex-col gap-1.5">
                {NAV_LINKS.map((item) => {
                  const isActive = currentRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleLinkClick(item.route)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? 'border border-[#FCBA25]/50 bg-[#211907] text-[#F5F1EA]'
                          : 'text-[#D1C0A6] hover:bg-[#161108] hover:text-[#F5F1EA]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="rounded-full bg-[#FCBA25]/20 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25]">
                          Ativo
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={() => handleLinkClick('/agendar')}
                className="shiny-cta mt-3 w-full py-2.5 text-center text-xs font-semibold"
              >
                <span className="shiny-cta-label">Montar orçamento</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
