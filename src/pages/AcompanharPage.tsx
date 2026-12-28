import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Printer,
  Search,
  ShieldCheck,
  Camera,
  Maximize2,
  X,
} from 'lucide-react';
import { WHATSAPP_NUMBER, type TrackingOrder } from '../data/siteData';
import { fetchTrackingOrderByPlate } from '../data/ordersStore';
import { AuroraBg } from '../components/AuroraBg';
import { BorderBeam } from '../components/BorderBeam';
import { Reveal } from '../components/Reveal';

function normalizePlate(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export const AcompanharPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeOrder, setActiveOrder] = useState<TrackingOrder | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searching, setSearching] = useState(false);
  const [photoModal, setPhotoModal] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = normalizePlate(query);
    if (!q) {
      setActiveOrder(null);
      setNotFound(false);
      return;
    }
    setSearching(true);
    const found = await fetchTrackingOrderByPlate(q);
    setSearching(false);
    if (found) {
      setActiveOrder(found);
      setNotFound(false);
    } else {
      setActiveOrder(null);
      setNotFound(true);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-black pb-24 pt-28 sm:pt-32">
      <AuroraBg className="opacity-35" />

      <div className="relative z-10 mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <Reveal className="space-y-3">
          <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#D1C0A6]">
            PORTAL DO CLIENTE · G30 ESTÉTICA AUTOMOTIVA
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#F5F1EA] sm:text-5xl">
            Acompanhar serviço no box.
          </h1>
          <p className="max-w-2xl text-sm text-[#A89F95] sm:text-base">
            Digite a placa do seu veículo ou o código do atendimento (ex.: J85-106 ou ORC-02) para
            consultar o andamento em tempo real.
          </p>
        </Reveal>

        {/* Search Box */}
        <form
          onSubmit={handleSearch}
          className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#33270B] bg-[#0D0B07]/90 p-4 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89F95]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite a placa ou código (ex.: GYN-4B21 ou J85-106)"
              className="w-full rounded-xl border border-[#2C220D] bg-black/75 py-3 pl-10 pr-4 font-[family-name:var(--font-mono)] text-xs uppercase text-[#F5F1EA] placeholder:normal-case placeholder:text-[#A89F95]/60 focus:border-[#FCBA25] focus:outline-none sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="shiny-cta shrink-0 px-6 py-3 text-xs font-semibold sm:text-sm disabled:opacity-60"
          >
            <span className="shiny-cta-label">
              {searching ? 'Consultando...' : 'Consultar'}
            </span>
          </button>
        </form>

        {notFound ? (
          <div className="mt-8 rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-8 text-center">
            <p className="text-sm font-semibold text-[#F5F1EA]">
              Nenhum serviço encontrado para esta placa ou código.
            </p>
            <p className="mt-1 text-xs text-[#A89F95]">
              Confira as letras e números digitados ou fale com nossa equipe no WhatsApp.
            </p>
          </div>
        ) : !activeOrder ? (
          <div className="mt-8 rounded-2xl border border-[#2C220D] bg-[#0D0B07]/85 p-8 text-center">
            <p className="text-sm font-semibold text-[#F5F1EA]">
              Consulta exclusiva por placa ou código
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A89F95]">
              Por privacidade, não exibimos a lista de veículos no pátio. Digite a placa do seu
              carro ou o código da OS/orçamento acima para visualizar apenas o andamento do seu
              atendimento.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {/* Vehicle Header Card */}
            <div className="relative overflow-hidden rounded-2xl border border-[#33270B] bg-[#0D0B07] p-6">
              <BorderBeam durationSec={10} />
              <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md border border-[#FCBA25]/50 bg-[#211907] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#FCBA25]">
                      {activeOrder.os}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
                      Placa {activeOrder.plate}
                    </span>
                    {activeOrder.mileage && (
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[#A89F95]">
                        · {activeOrder.mileage}
                      </span>
                    )}
                  </div>
                  <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA]">
                    {activeOrder.vehicle}
                  </h2>
                  <p className="text-xs text-[#A89F95]">
                    Cliente: <span className="text-[#F5F1EA]">{activeOrder.client}</span> ·{' '}
                    {activeOrder.serviceSummary}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-1 md:items-end">
                  <span className="rounded-full border border-[#D1C0A6]/35 bg-[#1A1310] px-3.5 py-1 text-xs font-semibold text-[#D1C0A6]">
                    {activeOrder.status} · Etapa {activeOrder.step} de {activeOrder.totalSteps}
                  </span>
                  <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#A89F95]">
                    Previsão de entrega: {activeOrder.estimatedDelivery}
                  </p>
                </div>
              </div>

              {/* 5-step Timeline */}
              <div className="relative z-10 mt-8 grid grid-cols-1 gap-3 sm:grid-cols-5">
                {activeOrder.steps.map((st, idx) => (
                  <div
                    key={st.label}
                    className={`rounded-xl border p-3.5 ${
                      st.current
                        ? 'border-[#FCBA25] bg-[#1D1607]'
                        : st.done
                        ? 'border-[#2E1E1E] bg-black/60'
                        : 'border-[#1E1415] bg-black/30 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#D1C0A6]">
                        0{idx + 1}
                      </span>
                      {st.done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#F5F1EA]">{st.label}</p>
                    <p className="mt-1 text-[11px] text-[#A89F95]">{st.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Box Photos */}
            {activeOrder.boxPhotos && activeOrder.boxPhotos.length > 0 && (
              <div className="rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-6">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-[#FCBA25]" />
                  <h3 className="font-[family-name:var(--font-display)] text-base text-[#F5F1EA]">
                    Registros do Box
                  </h3>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeOrder.boxPhotos.map((photo) => (
                    <div
                      key={photo.title}
                      className="overflow-hidden rounded-xl border border-[#2C220D] bg-black/50"
                    >
                      <button
                        type="button"
                        onClick={() => setPhotoModal(photo.image)}
                        className="group relative block aspect-[16/10] w-full overflow-hidden"
                      >
                        <img
                          src={photo.image}
                          alt={photo.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-black/70 text-[#F5F1EA]">
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </button>
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#F5F1EA]">{photo.title}</p>
                          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#D1C0A6]">
                            {photo.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#A89F95]">{photo.caption}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 12-Point Digital Intake Checklist */}
            {activeOrder.checklist && (
              <div className="rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-[#FCBA25]" />
                    <h3 className="font-[family-name:var(--font-display)] text-base text-[#F5F1EA]">
                      Vistoria Digital de Entrada
                    </h3>
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-emerald-400">
                    12/12 itens verificados
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {activeOrder.checklist.map((c) => (
                    <div
                      key={c.item}
                      className="flex items-center justify-between rounded-lg border border-[#241E11] bg-black/45 px-3 py-2 text-xs"
                    >
                      <span className="text-[#A89F95]">{c.item}</span>
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#F5F1EA]">
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Digital Warranty Certificate */}
            {activeOrder.warranty && (
              <div className="relative overflow-hidden rounded-2xl border border-[#D1C0A6]/40 bg-gradient-to-br from-[#17110E] via-[#0D0B07] to-black p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="flex items-start gap-4">
                    <img
                      src="/favicon.svg"
                      alt="Selo G30"
                      className="h-14 w-14 shrink-0 rounded-full border border-[#FCBA25]/50 object-cover"
                    />
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[#D1C0A6]">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Certificado Oficial de Garantia</span>
                      </div>
                      <h3 className="font-[family-name:var(--font-display)] text-lg text-[#F5F1EA] sm:text-xl">
                        {activeOrder.warranty.protection}
                      </h3>
                      <p className="font-[family-name:var(--font-mono)] text-xs text-[#A89F95]">
                        Registro: {activeOrder.warranty.certificateId} · Validade:{' '}
                        {activeOrder.warranty.validUntil}
                      </p>
                      <p className="text-xs text-[#D1C0A6]">
                        Próxima manutenção recomendada: {activeOrder.warranty.nextReview}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="shiny-cta shiny-cta--obsidian inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold"
                    >
                      <span className="shiny-cta-label inline-flex items-center gap-2">
                        <Printer className="h-3.5 w-3.5" />
                        Imprimir / Salvar em PDF
                      </span>
                    </button>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        `Olá, G30! Gostaria de agendar a revisão semestral do certificado ${activeOrder.warranty.certificateId} (${activeOrder.vehicle}).`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="shiny-cta px-4 py-2.5 text-xs font-semibold"
                    >
                      <span className="shiny-cta-label">Agendar revisão semestral →</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Photo Lightbox */}
      {photoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setPhotoModal(null)}
        >
          <div className="relative max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Fechar foto"
              onClick={() => setPhotoModal(null)}
              className="absolute -top-11 right-0 rounded-full border border-[#3A2B0A] bg-[#0D0B07] p-2 text-[#F5F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={photoModal}
              alt="Registro do box"
              className="max-h-[80vh] w-full rounded-2xl border border-[#3A2B0A] object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
};
