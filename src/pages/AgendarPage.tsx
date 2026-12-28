import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  SERVICES,
  TIME_SLOTS,
  VEHICLE_SIZES,
  WHATSAPP_NUMBER,
  type ServiceCategory,
} from '../data/siteData';
import {
  addCustomerQuoteAsync,
  DEFAULT_SERVICE_PRICES,
  fetchServicePricesFromServer,
  loadServicePrices,
} from '../data/ordersStore';
import { Reveal } from '../components/Reveal';

interface AgendarPageProps {
  preselectedServiceId?: string;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const AgendarPage: React.FC<AgendarPageProps> = ({ preselectedServiceId }) => {
  const [vehicleSize, setVehicleSize] = useState('sedan');
  const [selectedServices, setSelectedServices] = useState<string[]>(
    preselectedServiceId ? [preselectedServiceId] : []
  );
  const [catFilter, setCatFilter] = useState<'Todos' | ServiceCategory>('Todos');

  const [calendarOpen, setCalendarOpen] = useState(false);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewMonth, setViewMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('09:30');

  const [carModel, setCarModel] = useState('');
  const [carColor, setCarColor] = useState('');
  const [plate, setPlate] = useState('');
  const [clientName, setClientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [levaTraz, setLevaTraz] = useState(false);
  const [isReviewRequest, setIsReviewRequest] = useState(false);
  const [submittedQuoteId, setSubmittedQuoteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [servicePrices, setServicePrices] = useState<Record<string, number>>(() =>
    loadServicePrices()
  );

  useEffect(() => {
    fetchServicePricesFromServer().then((serverPrices) => {
      if (serverPrices) setServicePrices(serverPrices);
    });
  }, []);

  const formatBRL = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredServices =
    catFilter === 'Todos' ? SERVICES : SERVICES.filter((s) => s.category === catFilter);

  const selectedServiceItems = SERVICES.filter((s) => selectedServices.includes(s.id));

  const estimatedTotal = useMemo(
    () =>
      selectedServiceItems.reduce(
        (sum, s) => sum + (servicePrices[s.id] ?? DEFAULT_SERVICE_PRICES[s.id] ?? 0),
        0
      ),
    [selectedServiceItems, servicePrices]
  );

  const estimatedDuration = useMemo(() => {
    if (selectedServiceItems.length === 0) return 'A definir';
    const min = Math.max(...selectedServiceItems.map((s) => s.minDays));
    const max = Math.max(...selectedServiceItems.map((s) => s.maxDays));
    if (max < 1) return 'Meio período';
    if (min === max) return `${min} ${min === 1 ? 'dia' : 'dias'}`;
    return `${Math.ceil(min)} a ${Math.ceil(max)} dias`;
  }, [selectedServiceItems]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [viewMonth]);

  const formatDatePt = (d: Date) =>
    `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
      2,
      '0'
    )}/${d.getFullYear()}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!carModel.trim() || !plate.trim() || !clientName.trim() || !whatsapp.trim()) {
      setErrorMsg('Preencha os campos obrigatórios: Modelo, Placa, Nome completo e WhatsApp.');
      return;
    }
    const sizeLabel = VEHICLE_SIZES.find((v) => v.id === vehicleSize)?.label || vehicleSize;
    const created = await addCustomerQuoteAsync({
      client: clientName.trim(),
      phone: whatsapp.trim(),
      vehicle: carModel.trim(),
      color: carColor.trim() || undefined,
      plate: plate.trim().toUpperCase(),
      size: sizeLabel,
      services:
        selectedServiceItems.length > 0
          ? selectedServiceItems.map((s) => s.name)
          : ['Avaliação geral no box'],
      preferredDate: selectedDate ? formatDatePt(selectedDate) : 'A combinar',
      preferredTime: selectedTime,
      estimatedValue: estimatedTotal,
      levaTraz,
      isReviewRequest: isReviewRequest || selectedServices.includes('pedido-revisao'),
      notes: notes.trim() || undefined,
    });
    setErrorMsg('');
    setSubmittedQuoteId(created.id);
  };

  const whatsappSummaryHref = useMemo(() => {
    const sizeLabel = VEHICLE_SIZES.find((v) => v.id === vehicleSize)?.label || vehicleSize;
    const srvList =
      selectedServiceItems.length > 0
        ? selectedServiceItems.map((s) => s.name).join(', ')
        : 'Avaliação geral no box';
    const dateStr = selectedDate ? formatDatePt(selectedDate) : 'A combinar';
    const msg = `Olá, G30! Gostaria de solicitar pré-orçamento:\n• Porte: ${sizeLabel}\n• Veículo: ${carModel} (${plate.toUpperCase()})\n• Serviços: ${srvList}\n• Data/Horário: ${dateStr} às ${selectedTime}\n• Nome: ${clientName}\n• WhatsApp: ${whatsapp}${
      notes ? `\n• Obs: ${notes}` : ''
    }`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [vehicleSize, selectedServiceItems, selectedDate, selectedTime, carModel, plate, clientName, whatsapp, notes]);

  return (
    <section className="min-h-screen bg-black pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Reveal className="space-y-3">
          <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.22em] text-[#D1C0A6]">
            PRÉ-SOLICITAÇÃO ONLINE · SETOR BUENO, GOIÂNIA
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#F5F1EA] sm:text-5xl">
            Montar orçamento e consultar horário.
          </h1>
          <p className="max-w-2xl text-sm text-[#A89F95] sm:text-base">
            Selecione o porte do veículo, os procedimentos desejados e escolha o melhor horário para
            vistoria presencial no box.
          </p>
        </Reveal>

        <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 3 Steps */}
          <div className="space-y-10 lg:col-span-8">
            {/* Step 01 */}
            <div className="rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                    PASSO 01
                  </span>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg text-[#F5F1EA] sm:text-xl">
                    Porte do veículo
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {VEHICLE_SIZES.map((size) => {
                  const active = vehicleSize === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setVehicleSize(size.id)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[#FCBA25] bg-[#1D1607]'
                          : 'border-[#2C220D] bg-black/50 hover:border-[#4A3B17]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#F5F1EA]">{size.label}</span>
                        {active && <Check className="h-4 w-4 text-[#FCBA25]" />}
                      </div>
                      <p className="mt-1 text-xs text-[#A89F95]">{size.examples}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 02 */}
            <div className="rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                    PASSO 02
                  </span>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg text-[#F5F1EA] sm:text-xl">
                    Serviços desejados
                  </h2>
                </div>
                <span className="rounded-full border border-[#3A2B0A] bg-black/60 px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
                  {String(selectedServices.length).padStart(2, '0')} selecionados
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {(['Todos', 'Proteção', 'Interior', 'Som e Tecnologia', 'Personalização e Casa'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                        catFilter === cat
                          ? 'border-[#FCBA25] bg-[#211907] text-[#F5F1EA]'
                          : 'border-[#2C220D] bg-black/40 text-[#A89F95] hover:text-[#F5F1EA]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredServices.map((srv) => {
                  const checked = selectedServices.includes(srv.id);
                  const price = servicePrices[srv.id] ?? DEFAULT_SERVICE_PRICES[srv.id] ?? 0;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => toggleService(srv.id)}
                      className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                        checked
                          ? 'border-[#FCBA25] bg-[#1D1607]'
                          : 'border-[#2C220D] bg-black/45 hover:border-[#4A3B17]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#D1C0A6]">
                            {srv.code} · {srv.duration}
                          </span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              checked
                                ? 'border-[#FCBA25] bg-[#FCBA25] text-black'
                                : 'border-[#4A3B17]'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-[#F5F1EA]">{srv.name}</p>
                        <p className="mt-1 text-xs text-[#A89F95]">{srv.shortDesc}</p>
                        <p className="mt-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#FCBA25]">
                          A partir de {formatBRL(price)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 03 */}
            <div className="rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-6">
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                PASSO 03
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg text-[#F5F1EA] sm:text-xl">
                Data, horário disponível e contato
              </h2>

              <div className="mt-5 space-y-5">
                {/* Date Picker Trigger */}
                <div>
                  <label
                    htmlFor="data-preferida"
                    className="block font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-[#D1C0A6]"
                  >
                    Data preferida para entrada no box
                  </label>
                  <button
                    id="data-preferida"
                    type="button"
                    onClick={() => setCalendarOpen(true)}
                    className="mt-2 flex w-full items-center justify-between rounded-xl border border-[#33270B] bg-black/60 px-4 py-3 text-sm text-[#F5F1EA] transition-colors hover:border-[#FCBA25]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-[#FCBA25]" />
                      <span>
                        {selectedDate ? formatDatePt(selectedDate) : 'Selecionar data no calendário'}
                      </span>
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#D1C0A6]">
                      Abrir agenda
                    </span>
                  </button>
                </div>

                {/* Time Slots */}
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-[#D1C0A6]">
                    Horários disponíveis
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {TIME_SLOTS.map((slot) => {
                      const active = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setSelectedTime(slot.time)}
                          className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-[#FCBA25] bg-[#1D1607] text-[#F5F1EA]'
                              : 'border-[#2C220D] bg-black/50 text-[#A89F95] hover:border-[#4A3B17]'
                          }`}
                        >
                          <span className="block font-[family-name:var(--font-mono)] text-sm font-semibold text-[#F5F1EA]">
                            {slot.time}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-[#D1C0A6]">
                            {slot.period}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contact Inputs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#D1C0A6]">
                      Modelo do veículo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex.: BMW 320i"
                      value={carModel}
                      onChange={(e) => setCarModel(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/70 px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder:text-[#A89F95]/50 focus:border-[#FCBA25] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D1C0A6]">
                      Cor do veículo
                    </label>
                    <input
                      type="text"
                      placeholder="Ex.: Cinza, Preto, Branco"
                      value={carColor}
                      onChange={(e) => setCarColor(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/70 px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder:text-[#A89F95]/50 focus:border-[#FCBA25] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D1C0A6]">Placa *</label>
                    <input
                      type="text"
                      required
                      maxLength={8}
                      placeholder="Ex.: GYN-4B21"
                      value={plate}
                      onChange={(e) => setPlate(e.target.value.toUpperCase())}
                      className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/70 px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm uppercase text-[#F5F1EA] placeholder:text-[#A89F95]/50 focus:border-[#FCBA25] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D1C0A6]">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Seu nome"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/70 px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder:text-[#A89F95]/50 focus:border-[#FCBA25] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#D1C0A6]">WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      placeholder="(62) 99999-0000"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/70 px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder:text-[#A89F95]/50 focus:border-[#FCBA25] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2.5">
                    <input
                      id="leva-traz-check"
                      type="checkbox"
                      checked={levaTraz}
                      onChange={(e) => setLevaTraz(e.target.checked)}
                      className="h-4 w-4 accent-[#FCBA25]"
                    />
                    <label htmlFor="leva-traz-check" className="text-xs text-[#D1C0A6]">
                      Quero solicitar serviço de <strong>Leva e Traz</strong> em Goiânia
                    </label>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <input
                      id="review-request-check"
                      type="checkbox"
                      checked={isReviewRequest}
                      onChange={(e) => setIsReviewRequest(e.target.checked)}
                      className="h-4 w-4 accent-[#FCBA25]"
                    />
                    <label htmlFor="review-request-check" className="text-xs text-[#D1C0A6]">
                      Incluir <strong>Pedido de Revisão</strong> (acompanhamento pós-serviço após finalização)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D1C0A6]">
                    Observações opcionais
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Conte algum detalhe sobre a pintura, riscos específicos ou dúvidas..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/70 px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder:text-[#A89F95]/50 focus:border-[#FCBA25] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Right Summary */}
          <aside className="lg:col-span-4">
            <div className="space-y-5 rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-[#241E11] pb-4">
                <h3 className="font-[family-name:var(--font-display)] text-base text-[#F5F1EA]">
                  Resumo em tempo real
                </h3>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
                  {String(selectedServices.length).padStart(2, '0')} itens
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#A89F95]">Porte do veículo</span>
                  <span className="font-semibold text-[#F5F1EA]">
                    {VEHICLE_SIZES.find((v) => v.id === vehicleSize)?.label}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A89F95]">Tempo estimado no box</span>
                  <span className="font-[family-name:var(--font-mono)] text-[#D1C0A6]">
                    {estimatedDuration}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A89F95]">Data e horário</span>
                  <span className="font-[family-name:var(--font-mono)] text-[#F5F1EA]">
                    {selectedDate ? formatDatePt(selectedDate) : 'A escolher'} · {selectedTime}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#241E11] pt-4">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#A89F95]">
                  Serviços marcados
                </p>
                {selectedServiceItems.length === 0 ? (
                  <p className="mt-2 text-xs text-[#A89F95]">
                    Nenhum serviço selecionado ainda. Você também pode enviar para avaliação no box.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-1.5">
                    {selectedServiceItems.map((s) => {
                      const price = servicePrices[s.id] ?? DEFAULT_SERVICE_PRICES[s.id] ?? 0;
                      return (
                        <li
                          key={s.id}
                          className="flex items-center justify-between gap-2 text-xs text-[#F5F1EA]"
                        >
                          <span className="truncate">• {s.name}</span>
                          <span className="shrink-0 font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                            {formatBRL(price)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#3A2B0A] bg-[#141007] px-4 py-3">
                <span className="text-xs font-medium text-[#D1C0A6]">Valor estimado</span>
                <span className="font-[family-name:var(--font-display)] text-lg text-[#FCBA25]">
                  {estimatedTotal > 0 ? formatBRL(estimatedTotal) : 'Sob avaliação'}
                </span>
              </div>

              {/* Emerald Guarantee Box */}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/25 p-3.5">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">
                      Pagamento somente na entrega do veículo
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-200/75">
                      Sem cobrança antecipada. O valor final é confirmado na vistoria presencial.
                    </p>
                  </div>
                </div>
              </div>

              {errorMsg && <p className="text-xs text-[#FCBA25]">{errorMsg}</p>}

              {submittedQuoteId ? (
                <div className="space-y-3 rounded-xl border border-[#FCBA25]/60 bg-[#1D1607] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#F5F1EA]">
                      Orçamento registrado!
                    </p>
                    <span className="rounded bg-[#FCBA25]/20 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#FCBA25]">
                      {submittedQuoteId}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D1C0A6]">
                    Seu orçamento já foi enviado para o painel da G30 Estética Automotiva. Se preferir, envie
                    também direto no WhatsApp:
                  </p>
                  <a
                    href={whatsappSummaryHref}
                    target="_blank"
                    rel="noreferrer"
                    className="shiny-cta block w-full py-2.5 text-center text-xs font-semibold"
                  >
                    <span className="shiny-cta-label">Confirmar no WhatsApp →</span>
                  </a>
                </div>
              ) : (
                <button type="submit" className="shiny-cta w-full py-3 text-xs font-semibold sm:text-sm">
                  <span className="shiny-cta-label">Solicitar orçamento gratuito →</span>
                </button>
              )}
            </div>
          </aside>
        </form>
      </div>

      {/* Calendar Modal */}
      {calendarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Calendário de agendamento G30"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setCalendarOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-display)] text-base text-[#F5F1EA]">
                Calendário de agendamento G30
              </h3>
              <button
                type="button"
                aria-label="Fechar calendário"
                onClick={() => setCalendarOpen(false)}
                className="rounded-full border border-[#33270B] p-1.5 text-[#A89F95] hover:text-[#F5F1EA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                aria-label="Mês anterior"
                onClick={() =>
                  setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))
                }
                className="rounded-lg border border-[#2C220D] p-1.5 text-[#F5F1EA] hover:border-[#FCBA25]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-[#D1C0A6]">
                {MONTHS_PT[viewMonth.getMonth()]} {viewMonth.getFullYear()}
              </span>
              <button
                type="button"
                aria-label="Próximo mês"
                onClick={() =>
                  setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))
                }
                className="rounded-lg border border-[#2C220D] p-1.5 text-[#F5F1EA] hover:border-[#FCBA25]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {calendarDays.map((dateObj, idx) => {
                if (!dateObj) return <div key={`empty-${idx}`} />;
                const isPast = dateObj < today;
                const isSunday = dateObj.getDay() === 0;
                const isSaturday = dateObj.getDay() === 6;
                const disabled = isPast || isSunday;
                const isSelected =
                  selectedDate &&
                  dateObj.getDate() === selectedDate.getDate() &&
                  dateObj.getMonth() === selectedDate.getMonth() &&
                  dateObj.getFullYear() === selectedDate.getFullYear();

                return (
                  <button
                    key={dateObj.toISOString()}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedDate(dateObj);
                      setCalendarOpen(false);
                    }}
                    className={`relative flex h-10 flex-col items-center justify-center rounded-lg border text-xs transition-colors ${
                      disabled
                        ? 'cursor-not-allowed border-transparent text-[#A89F95]/30'
                        : isSelected
                        ? 'border-[#FCBA25] bg-[#FCBA25] font-semibold text-white'
                        : 'border-[#241E11] bg-black/50 text-[#F5F1EA] hover:border-[#FCBA25]/60'
                    }`}
                  >
                    <span>{dateObj.getDate()}</span>
                    {!disabled && (
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          isSaturday ? 'bg-[#D1C0A6]' : 'bg-emerald-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#241E11] pt-3 text-[10px] text-[#A89F95]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Disponível
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D1C0A6]" />
                Sáb 08h–14h
              </span>
              <span>Dom / Feriado: fechado</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
