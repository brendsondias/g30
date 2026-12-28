import { DEMO_ORDERS, SERVICES, type TrackingOrder } from './siteData';

export type KanbanStage =
  | 'Agendado'
  | 'Vistoria'
  | 'Em execução'
  | 'Controle de qualidade'
  | 'Pronto';

export type UserRole = 'owner' | 'attendant';

export interface CrmSessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AttendantAccount {
  id: string;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export interface CrmOrder {
  os: string;
  plate: string;
  vehicle: string;
  color?: string;
  client: string;
  phone: string;
  size: string;
  stage: KanbanStage;
  services: string[];
  value: number;
  photosCount: number;
  intakeDate: string;
  estimatedDelivery: string;
  notes?: string;
  attendantId?: string;
  attendantName?: string;
  createdDate?: string; // YYYY-MM-DD
  isReviewRequest?: boolean;
}

export interface PreBooking {
  id: string;
  client: string;
  phone: string;
  vehicle: string;
  color?: string;
  plate: string;
  size: string;
  services: string[];
  preferredDate: string;
  preferredTime: string;
  estimatedValue: number;
  levaTraz: boolean;
  notes?: string;
  attendantId?: string;
  attendantName?: string;
  isReviewRequest?: boolean;
}

export interface CustomerQuote {
  id: string;
  client: string;
  phone: string;
  vehicle: string;
  color?: string;
  plate: string;
  size: string;
  services: string[];
  preferredDate: string;
  preferredTime: string;
  estimatedValue: number;
  levaTraz: boolean;
  isReviewRequest?: boolean;
  notes?: string;
  createdAt: string;
}

export type LeadStatus = 'Orçamento' | 'Pátio' | 'Finalizado';

export interface CustomerLead {
  id: string;
  client: string;
  phone: string;
  vehicle: string;
  color: string;
  plate: string;
  services: string[];
  status: LeadStatus;
  createdAt: string;
}

export interface ReviewEntry {
  id: string;
  os: string;
  client: string;
  phone: string;
  vehicle: string;
  color?: string;
  plate: string;
  services: string[];
  value: number;
  startedAt: number; // epoch ms when moved to Revisões
}

export const STAGES: KanbanStage[] = [
  'Agendado',
  'Vistoria',
  'Em execução',
  'Controle de qualidade',
  'Pronto',
];

export const DEFAULT_SERVICE_PRICES: Record<string, number> = {
  ppf: 4500,
  'vitrificacao-ceramica': 1800,
  'peliculas-especiais': 1600,
  'central-multimidia': 1500,
  'som-automotivo': 1200,
  'alarmes-seguranca': 550,
  'bancos-couro': 350,
  'bancos-tecido': 450,
  'oxi-sanitizacao': 220,
  'plotter-automotivo': 800,
  'pelicula-residencial': 950,
  'polimento-cristalizacao': 750,
  'pedido-revisao': 0,
};

export const INITIAL_CRM_ORDERS: CrmOrder[] = [
  {
    os: 'J85-103',
    plate: 'GOI-9C14',
    vehicle: 'Jeep Renegade Branco',
    client: 'Camila Torres',
    phone: '(62) 99912-3411',
    size: 'SUV',
    stage: 'Vistoria',
    services: ['Bancos de Tecido e Impermeabilização', 'Oxi-sanitização de Cabine e Ar', 'Central Multimídia e CarPlay'],
    value: 2170,
    photosCount: 2,
    intakeDate: '16/12/2026 às 09:30',
    estimatedDelivery: '16/12/2026 às 18:00',
    notes: 'Veículo retirado via Leva e Traz no Setor Bueno.',
    attendantId: 'atd-2',
    attendantName: 'Marcos Paulo',
    createdDate: '2026-12-16',
  },
  {
    os: 'J85-101',
    plate: 'GYN-4B21',
    vehicle: 'Ford Ranger 2026 Cinza',
    client: 'Rafael Mendes',
    phone: '(62) 99844-1029',
    size: 'Picape / Esportivo',
    stage: 'Em execução',
    services: ['Película PPF (Paint Protection Film)', 'Películas Especiais (Window Blue®)'],
    value: 6100,
    photosCount: 4,
    intakeDate: '15/12/2026 às 08:30',
    estimatedDelivery: '17/12/2026 às 17:30',
    notes: 'Estúdio climatizado reservado para finalização de bordas.',
    attendantId: 'atd-1',
    attendantName: 'Éder Silva',
    createdDate: '2026-12-15',
  },
  {
    os: 'J85-102',
    plate: 'MAR-7180',
    vehicle: 'Porsche 718 Boxster Azul',
    client: 'Eduardo Silva',
    phone: '(62) 99201-8840',
    size: 'Picape / Esportivo',
    stage: 'Controle de qualidade',
    services: ['Película PPF (Paint Protection Film)', 'Combo Vitrificação Automotiva', 'Limpeza e Hidratação de Couro'],
    value: 6650,
    photosCount: 3,
    intakeDate: '14/12/2026 às 09:00',
    estimatedDelivery: '17/12/2026 às 16:00',
    notes: 'Em cura final sob lâmpadas IR.',
    attendantId: 'atd-1',
    attendantName: 'Éder Silva',
    createdDate: '2026-12-14',
  },
  {
    os: 'J85-104',
    plate: 'SET-2D88',
    vehicle: 'Audi Q5 Preto',
    client: 'Lucas Ferreira',
    phone: '(62) 99155-7720',
    size: 'SUV',
    stage: 'Pronto',
    services: ['Combo Vitrificação Automotiva', 'Som Automotivo e Projetos', 'Películas Especiais (Window Blue®)'],
    value: 4600,
    photosCount: 5,
    intakeDate: '13/12/2026 às 08:30',
    estimatedDelivery: '16/12/2026 às 17:00',
    notes: 'Aprovado 100% no controle de qualidade. Certificado emitido.',
    attendantId: 'atd-2',
    attendantName: 'Marcos Paulo',
    createdDate: '2026-11-22',
  },
];

export const INITIAL_PRE_BOOKINGS: PreBooking[] = [
  {
    id: 'PRE-01',
    client: 'Mariana Costa',
    phone: '(62) 99610-4455',
    vehicle: 'Toyota Corolla Cross',
    plate: 'KLM-8A12',
    size: 'SUV',
    services: ['Películas Especiais (Window Blue®)', 'Combo Vitrificação Automotiva'],
    preferredDate: '18/12/2026',
    preferredTime: '09:30',
    estimatedValue: 3400,
    levaTraz: true,
  },
];

export const INITIAL_CUSTOMER_QUOTES: CustomerQuote[] = [
  {
    id: 'ORC-01',
    client: 'Bruno Henrique',
    phone: '(62) 99877-2211',
    vehicle: 'Honda Civic Touring Preto',
    plate: 'GYN-7E45',
    size: 'Sedan',
    services: ['Película PPF (Paint Protection Film)', 'Central Multimídia e CarPlay'],
    preferredDate: '19/12/2026',
    preferredTime: '11:00',
    estimatedValue: 6000,
    levaTraz: false,
    notes: 'Gostaria de orçamento para PPF frontal + desbloqueio do CarPlay.',
    createdAt: 'Hoje · 15:40',
  },
];

const ORDERS_STORAGE_KEY = 'junin85_crm_orders_v1';
const PRE_BOOKINGS_STORAGE_KEY = 'junin85_pre_bookings_v1';
const QUOTES_STORAGE_KEY = 'junin85_customer_quotes_v1';
const PRICES_STORAGE_KEY = 'junin85_service_prices_v1';
const ATTENDANTS_STORAGE_KEY = 'junin85_attendants_v1';
const SESSION_STORAGE_KEY = 'junin85_crm_session_v1';
const OWNER_STORAGE_KEY = 'junin85_owner_account_v1';

export interface OwnerProfile {
  id: string;
  name: string;
  email: string;
  role: 'owner';
}

export function loadOwnerProfile(): OwnerProfile | null {
  try {
    const raw = localStorage.getItem(OWNER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email) {
        return {
          id: parsed.id || 'owner-1',
          name: parsed.name || 'Gerente / Dono Junin 85',
          email: parsed.email,
          role: 'owner',
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveOwnerProfile(owner: OwnerProfile | null): void {
  try {
    if (!owner) {
      localStorage.removeItem(OWNER_STORAGE_KEY);
    } else {
      localStorage.setItem(OWNER_STORAGE_KEY, JSON.stringify(owner));
    }
  } catch {
    // ignore
  }
}

export function todayIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function loadAttendants(): AttendantAccount[] {
  try {
    const raw = localStorage.getItem(ATTENDANTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveAttendants(list: AttendantAccount[]): void {
  try {
    localStorage.setItem(ATTENDANTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function loadCrmSession(): CrmSessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.id && parsed.role) return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveCrmSession(user: CrmSessionUser | null): void {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

export function loadServicePrices(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PRICES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SERVICE_PRICES, ...parsed };
      }
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SERVICE_PRICES };
}

export function saveServicePrices(prices: Record<string, number>, sync = true): void {
  try {
    localStorage.setItem(PRICES_STORAGE_KEY, JSON.stringify(prices));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/prices', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prices }),
    }).catch(() => {});
  }
}

export function getServicePriceByName(
  serviceName: string,
  prices: Record<string, number>
): number {
  const srv = SERVICES.find((s) => s.name === serviceName);
  if (!srv) return 0;
  return prices[srv.id] ?? DEFAULT_SERVICE_PRICES[srv.id] ?? 0;
}

export function loadCrmOrders(): CrmOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_CRM_ORDERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore
  }
  return INITIAL_CRM_ORDERS;
}

export function saveCrmOrders(orders: CrmOrder[], sync = true): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders }),
    }).catch(() => {});
  }
}

export function loadPreBookings(): PreBooking[] {
  try {
    const raw = localStorage.getItem(PRE_BOOKINGS_STORAGE_KEY);
    if (!raw) return INITIAL_PRE_BOOKINGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return INITIAL_PRE_BOOKINGS;
}

export function savePreBookings(list: PreBooking[], sync = true): void {
  try {
    localStorage.setItem(PRE_BOOKINGS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/pre-bookings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preBookings: list }),
    }).catch(() => {});
  }
}

const LEADS_STORAGE_KEY = 'junin85_leads_v1';
const REVIEWS_STORAGE_KEY = 'junin85_reviews_v1';
const WAITING_STORAGE_KEY = 'junin85_waiting_v1';

export function loadWaitingOrders(): CrmOrder[] {
  try {
    const raw = localStorage.getItem(WAITING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return [];
}

export function saveWaitingOrders(waitingOrders: CrmOrder[], sync = true): void {
  try {
    localStorage.setItem(WAITING_STORAGE_KEY, JSON.stringify(waitingOrders));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/waiting', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ waitingOrders }),
    }).catch(() => {});
  }
}

export function loadCustomerLeads(): CustomerLead[] {
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return [];
}

export function saveCustomerLeads(leads: CustomerLead[], sync = true): void {
  try {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/leads', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leads }),
    }).catch(() => {});
  }
}

export function loadReviewEntries(): ReviewEntry[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return [];
}

export function saveReviewEntries(reviews: ReviewEntry[], sync = true): void {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/reviews', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviews }),
    }).catch(() => {});
  }
}

export function loadCustomerQuotes(): CustomerQuote[] {
  try {
    const raw = localStorage.getItem(QUOTES_STORAGE_KEY);
    if (!raw) return INITIAL_CUSTOMER_QUOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return INITIAL_CUSTOMER_QUOTES;
}

export function saveCustomerQuotes(quotes: CustomerQuote[], sync = true): void {
  try {
    localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(quotes));
  } catch {
    // ignore
  }
  if (sync) {
    fetch('/api/quotes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quotes }),
    }).catch(() => {});
  }
}

export function addCustomerQuote(
  quote: Omit<CustomerQuote, 'id' | 'createdAt'>
): CustomerQuote {
  const existing = loadCustomerQuotes();
  const maxNum = existing.reduce((max, q) => {
    const m = Number(q.id.split('-')[1]);
    return Number.isFinite(m) && m > max ? m : max;
  }, 1);
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
    2,
    '0'
  )}`;
  const created: CustomerQuote = {
    ...quote,
    id: `ORC-${String(maxNum + 1).padStart(2, '0')}`,
    createdAt: `Hoje · ${timeStr}`,
  };
  saveCustomerQuotes([created, ...existing]);
  return created;
}

export function resetOrdersStore(): {
  orders: CrmOrder[];
  preBookings: PreBooking[];
  quotes: CustomerQuote[];
  prices: Record<string, number>;
} {
  saveCrmOrders(INITIAL_CRM_ORDERS, false);
  savePreBookings(INITIAL_PRE_BOOKINGS, false);
  saveCustomerQuotes(INITIAL_CUSTOMER_QUOTES, false);
  saveServicePrices(DEFAULT_SERVICE_PRICES, false);
  return {
    orders: INITIAL_CRM_ORDERS,
    preBookings: INITIAL_PRE_BOOKINGS,
    quotes: INITIAL_CUSTOMER_QUOTES,
    prices: { ...DEFAULT_SERVICE_PRICES },
  };
}

function stageToSteps(stage: KanbanStage, notes?: string): {
  step: number;
  steps: TrackingOrder['steps'];
} {
  const stageIdx = Math.max(0, STAGES.indexOf(stage));
  const stepNum = stageIdx + 1;

  const definitions = [
    { label: 'Entrada no box', detail: 'Check-in registrado na Av. 85' },
    { label: 'Vistoria digital', detail: 'Inspeção de entrada e fotos registradas' },
    { label: 'Execução técnica', detail: notes || 'Serviços em andamento no estúdio' },
    { label: 'Controle de qualidade', detail: 'Conferência técnica e acabamento final' },
    { label: 'Pronto para entrega', detail: 'Liberado para retirada na Av. 85' },
  ];

  return {
    step: stepNum,
    steps: definitions.map((def, idx) => {
      if (stage === 'Pronto') {
        return { ...def, done: true, current: idx === 4 };
      }
      if (idx < stageIdx) {
        return { ...def, done: true };
      }
      if (idx === stageIdx) {
        return { ...def, done: false, current: true };
      }
      return { ...def, done: false };
    }),
  };
}

export function getAllTrackingOrders(): TrackingOrder[] {
  const crmOrders = loadCrmOrders();

  return crmOrders.map((crm) => {
    const demoMatch = DEMO_ORDERS.find((d) => d.os === crm.os);
    const { step, steps } = stageToSteps(crm.stage, crm.notes);

    return {
      os: crm.os,
      plate: crm.plate,
      vehicle: crm.vehicle,
      client: crm.client,
      status: crm.stage,
      step,
      totalSteps: 5,
      serviceSummary: crm.services.join(' + '),
      intakeDate: crm.intakeDate,
      estimatedDelivery: crm.estimatedDelivery,
      mileage: demoMatch?.mileage,
      steps,
      checklist: demoMatch?.checklist,
      boxPhotos: demoMatch?.boxPhotos,
      warranty: demoMatch?.warranty,
    };
  });
}

export function crmOrderToTrackingOrder(crm: CrmOrder): TrackingOrder {
  const demoMatch = DEMO_ORDERS.find((d) => d.os === crm.os);
  const { step, steps } = stageToSteps(crm.stage, crm.notes);
  return {
    os: crm.os,
    plate: crm.plate,
    vehicle: crm.vehicle,
    client: crm.client,
    status: crm.stage,
    step,
    totalSteps: 5,
    serviceSummary: crm.services.join(' + '),
    intakeDate: crm.intakeDate,
    estimatedDelivery: crm.estimatedDelivery,
    mileage: demoMatch?.mileage,
    steps,
    checklist: demoMatch?.checklist,
    boxPhotos: demoMatch?.boxPhotos,
    warranty: demoMatch?.warranty,
  };
}

export async function hydrateStoreFromServer(): Promise<{
  orders: CrmOrder[];
  preBookings: PreBooking[];
  quotes: CustomerQuote[];
  leads: CustomerLead[];
  reviews: ReviewEntry[];
  waitingOrders: CrmOrder[];
  prices: Record<string, number>;
  attendants: AttendantAccount[];
  ownerProfile: OwnerProfile | null;
} | null> {
  try {
    const res = await fetch('/api/state');
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.orders)) saveCrmOrders(data.orders, false);
    if (Array.isArray(data.preBookings)) savePreBookings(data.preBookings, false);
    if (Array.isArray(data.quotes)) saveCustomerQuotes(data.quotes, false);
    if (Array.isArray(data.leads)) saveCustomerLeads(data.leads, false);
    if (Array.isArray(data.reviews)) saveReviewEntries(data.reviews, false);
    if (Array.isArray(data.waitingOrders)) saveWaitingOrders(data.waitingOrders, false);
    if (data.prices) saveServicePrices(data.prices, false);
    if (Array.isArray(data.attendants)) saveAttendants(data.attendants);
    if (data.ownerProfile) saveOwnerProfile(data.ownerProfile);
    return data;
  } catch {
    return null;
  }
}

export async function loginCrmUser(
  email: string,
  password: string
): Promise<{ user?: CrmSessionUser; error?: string }> {
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || 'E-mail ou senha inválidos.' };
    }
    return { user: data.user };
  } catch {
    return { error: 'Servidor de autenticação indisponível. Inicie a API (npm run server).' };
  }
}

export async function createAttendantOnServer(
  name: string,
  email: string,
  password: string
): Promise<{ attendants?: AttendantAccount[]; error?: string }> {
  try {
    const res = await fetch('/api/attendants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || 'Erro ao criar atendente.' };
    }
    if (Array.isArray(data.attendants)) saveAttendants(data.attendants);
    return { attendants: data.attendants };
  } catch {
    return { error: 'Servidor indisponível.' };
  }
}

export async function toggleAttendantOnServer(id: string): Promise<AttendantAccount[] | null> {
  try {
    const res = await fetch('/api/attendants/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.attendants)) {
      saveAttendants(data.attendants);
      return data.attendants;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function deleteAttendantOnServer(id: string): Promise<AttendantAccount[] | null> {
  try {
    const res = await fetch('/api/attendants/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.attendants)) {
      saveAttendants(data.attendants);
      return data.attendants;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function updateOwnerOnServer(
  name: string,
  email: string,
  password?: string
): Promise<{ ownerProfile?: OwnerProfile; error?: string }> {
  try {
    const res = await fetch('/api/owner', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || 'Erro ao atualizar conta.' };
    }
    if (data.ownerProfile) saveOwnerProfile(data.ownerProfile);
    return { ownerProfile: data.ownerProfile };
  } catch {
    return { error: 'Servidor indisponível.' };
  }
}

export async function fetchServicePricesFromServer(): Promise<Record<string, number> | null> {
  try {
    const res = await fetch('/api/prices');
    if (!res.ok) return null;
    const data = await res.json();
    if (data.prices) {
      saveServicePrices(data.prices, false);
      return data.prices;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function addCustomerQuoteAsync(
  quote: Omit<CustomerQuote, 'id' | 'createdAt'>
): Promise<CustomerQuote> {
  try {
    const res = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(quote),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.quote) {
        const existing = loadCustomerQuotes();
        saveCustomerQuotes([data.quote, ...existing.filter((q) => q.id !== data.quote.id)], false);
        return data.quote;
      }
    }
  } catch {
    // fallback to local
  }
  return addCustomerQuote(quote);
}

export async function fetchTrackingOrderByPlate(plateOrCode: string): Promise<TrackingOrder | null> {
  const clean = plateOrCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!clean) return null;
  try {
    const res = await fetch(`/api/track?plate=${encodeURIComponent(clean)}`);
    if (res.ok) {
      const data = await res.json();
      return data.order ? crmOrderToTrackingOrder(data.order) : null;
    }
  } catch {
    // fallback to local
  }
  const all = getAllTrackingOrders();
  return (
    all.find(
      (o) =>
        o.plate.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') === clean ||
        o.os.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') === clean
    ) || null
  );
}

export async function resetOrdersStoreAsync(): Promise<{
  orders: CrmOrder[];
  preBookings: PreBooking[];
  quotes: CustomerQuote[];
  prices: Record<string, number>;
  attendants: AttendantAccount[];
  ownerProfile: OwnerProfile | null;
}> {
  try {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      saveCrmOrders(data.orders, false);
      savePreBookings(data.preBookings, false);
      saveCustomerQuotes(data.quotes, false);
      saveServicePrices(data.prices, false);
      saveAttendants(data.attendants);
      if (data.ownerProfile) saveOwnerProfile(data.ownerProfile);
      return data;
    }
  } catch {
    // fallback
  }
  const local = resetOrdersStore();
  return { ...local, attendants: loadAttendants(), ownerProfile: loadOwnerProfile() };
}
