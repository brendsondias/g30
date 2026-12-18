import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, Clock } from 'lucide-react';
import { SERVICES, type ServiceCategory } from '../data/siteData';
import { Reveal } from '../components/Reveal';
import type { AppRoute } from '../components/Header';

interface ServicosPageProps {
  initialServiceId?: string;
  onNavigate: (route: AppRoute, serviceId?: string) => void;
  onScheduleWithService: (serviceId: string) => void;
}

const CATEGORIES: { label: string; value: 'Todos' | ServiceCategory; count: string }[] = [
  { label: 'Todos', value: 'Todos', count: '12' },
  { label: 'Proteção', value: 'Proteção', count: '04' },
  { label: 'Interior', value: 'Interior', count: '03' },
  { label: 'Som e Tecnologia', value: 'Som e Tecnologia', count: '03' },
  { label: 'Personalização e Casa', value: 'Personalização e Casa', count: '02' },
];

export const ServicosPage: React.FC<ServicosPageProps> = ({
  initialServiceId,
  onNavigate,
  onScheduleWithService,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ServiceCategory>('Todos');
  const [openId, setOpenId] = useState<string | null>(initialServiceId || SERVICES[0].id);

  useEffect(() => {
    if (initialServiceId) {
      setSelectedCategory('Todos');
      setOpenId(initialServiceId);
      const timer = setTimeout(() => {
        const el = document.getElementById(`service-${initialServiceId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 90);
      return () => clearTimeout(timer);
    }
  }, [initialServiceId]);

  const filtered =
    selectedCategory === 'Todos'
      ? SERVICES
      : SERVICES.filter((s) => s.category === selectedCategory);

  return (
    <section className="min-h-screen bg-black pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <Reveal className="space-y-3">
          <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#D1C0A6]">
            G30 ESTÉTICA AUTOMOTIVA · SETOR BUENO · GOIÂNIA
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#F5F1EA] sm:text-5xl">
            Catálogo de serviços.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#A89F95] sm:text-base">
            Escolha o que seu carro precisa e monte sua pré-solicitação. O valor final é confirmado
            na vistoria presencial.
          </p>
        </Reveal>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar serviços por categoria"
          className="mt-8 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  const first =
                    cat.value === 'Todos'
                      ? SERVICES[0]
                      : SERVICES.find((s) => s.category === cat.value);
                  setOpenId(first?.id || null);
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#FCBA25] bg-[#211907] text-[#F5F1EA]'
                    : 'border-[#2C220D] bg-[#0D0B07] text-[#A89F95] hover:border-[#4A3B17] hover:text-[#F5F1EA]'
                }`}
              >
                <span>{cat.label}</span>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#D1C0A6]">
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Accordion List */}
        <div className="mt-8 space-y-3">
          {filtered.map((srv) => {
            const isOpen = openId === srv.id;
            return (
              <div
                key={srv.id}
                id={`service-${srv.id}`}
                className={`scroll-mt-28 overflow-hidden rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-[#FCBA25]/70 bg-[#141007]'
                    : 'border-[#2C220D] bg-[#0D0B07] hover:border-[#3A2B0A]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : srv.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#FCBA25]">
                      {srv.code}
                    </span>
                    <div>
                      <h2 className="font-[family-name:var(--font-display)] text-base text-[#F5F1EA] sm:text-lg">
                        {srv.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#A89F95]">{srv.shortDesc}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden rounded-full border border-[#33270B] bg-black/50 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#D1C0A6] sm:inline-block">
                      {srv.duration}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#D1C0A6] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#FCBA25]' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-[#221415] px-5 pb-6 pt-5 sm:px-6">
                    <p className="text-sm leading-relaxed text-[#F5F1EA]/90">{srv.fullDesc}</p>

                    <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
                      <div className="md:col-span-8">
                        <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[#D1C0A6]">
                          O que está incluso
                        </p>
                        <ul className="mt-3 space-y-2">
                          {srv.included.map((item) => (
                            <li key={item} className="flex items-start gap-2.5 text-xs text-[#A89F95] sm:text-sm">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FCBA25]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#2C220D] bg-black/55 p-4 md:col-span-4">
                        <div>
                          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#A89F95]">
                            Tempo médio estimado
                          </p>
                          <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#F5F1EA]">
                            <Clock className="h-4 w-4 text-[#D1C0A6]" />
                            <span>{srv.duration}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onScheduleWithService(srv.id)}
                          className="shiny-cta w-full py-2.5 text-center text-xs font-semibold"
                        >
                          <span className="shiny-cta-label">Agendar este serviço →</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-semibold text-[#F5F1EA]">
              Precisa combinar mais de um procedimento?
            </p>
            <p className="mt-1 text-xs text-[#A89F95]">
              Monte sua pré-solicitação escolhendo o porte do veículo e os serviços desejados.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/agendar')}
            className="shiny-cta shrink-0 px-6 py-3 text-xs font-semibold sm:text-sm"
          >
            <span className="shiny-cta-label">Montar orçamento personalizado →</span>
          </button>
        </div>
      </div>
    </section>
  );
};
