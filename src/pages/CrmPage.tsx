import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  GripVertical,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Palette,
  PauseCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  SERVICES,
  TIME_SLOTS,
  VEHICLE_SIZES,
} from '../data/siteData';
import {
  createAttendantOnServer,
  DEFAULT_SERVICE_PRICES,
  deleteAttendantOnServer,
  getServicePriceByName,
  hydrateStoreFromServer,
  loadAttendants,
  loadCrmOrders,
  loadCrmSession,
  loadCustomerLeads,
  loadCustomerQuotes,
  loadOwnerProfile,
  loadPreBookings,
  loadReviewEntries,
  loadServicePrices,
  loadWaitingOrders,
  loginCrmUser,
  saveCrmOrders,
  saveCrmSession,
  saveCustomerLeads,
  saveCustomerQuotes,
  savePreBookings,
  saveReviewEntries,
  saveServicePrices,
  saveWaitingOrders,
  STAGES,
  todayIsoDate,
  toggleAttendantOnServer,
  updateOwnerOnServer,
  type AttendantAccount,
  type CrmOrder,
  type CrmSessionUser,
  type CustomerLead,
  type CustomerQuote,
  type KanbanStage,
  type LeadStatus,
  type OwnerProfile,
  type PreBooking,
  type ReviewEntry,
} from '../data/ordersStore';
import type { AppRoute } from '../components/Header';
import { BorderBeam } from '../components/BorderBeam';
import { JuninLogo } from '../components/JuninLogo';
import { SiteEditorPanel } from '../components/SiteEditorPanel';

interface CrmPageProps {
  onNavigate: (route: AppRoute) => void;
}

type CrmTab =
  | 'patio'
  | 'em-espera'
  | 'orcamentos'
  | 'pre-agendados'
  | 'agenda'
  | 'clientes'
  | 'revisoes'
  | 'atendentes'
  | 'dados-clientes'
  | 'precos'
  | 'edicao'
  | 'financeiro'
  | 'conta';

function hasReviewService(services?: string[]): boolean {
  return Array.isArray(services) && services.some((s) => s.toLowerCase().includes('revis'));
}

function buildDirectWhatsAppUrl(phone: string, text?: string): string {
  const rawDigits = String(phone || '').replace(/\D/g, '');
  const digits =
    rawDigits.length > 0 && !rawDigits.startsWith('55') && rawDigits.length <= 11
      ? `55${rawDigits}`
      : rawDigits;
  const base = `https://api.whatsapp.com/send/?phone=${digits}`;
  return text ? `${base}&text=${encodeURIComponent(text)}` : base;
}

function formatElapsed(startedAt: number, nowMs: number): string {
  const totalSeconds = Math.max(0, Math.floor((nowMs - startedAt) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) {
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
  }
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}
function formatBRL(val: number): string {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
}

export const CrmPage: React.FC<CrmPageProps> = ({ onNavigate }) => {
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile | null>(() => loadOwnerProfile());
  const [sessionUser, setSessionUser] = useState<CrmSessionUser | null>(() => loadCrmSession());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Owner account edit form
  const [ownerNameInput, setOwnerNameInput] = useState(() => loadOwnerProfile()?.name || '');
  const [ownerEmailInput, setOwnerEmailInput] = useState(() => loadOwnerProfile()?.email || '');
  const [ownerPasswordInput, setOwnerPasswordInput] = useState('');
  const [ownerPasswordConfirm, setOwnerPasswordConfirm] = useState('');
  const [ownerSaveMsg, setOwnerSaveMsg] = useState('');
  const [ownerSaveError, setOwnerSaveError] = useState('');

  const [activeTab, setActiveTab] = useState<CrmTab>('patio');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [orders, setOrders] = useState<CrmOrder[]>(() => loadCrmOrders());
  const [preBookings, setPreBookings] = useState<PreBooking[]>(() => loadPreBookings());
  const [quotes, setQuotes] = useState<CustomerQuote[]>(() => loadCustomerQuotes());
  const [leads, setLeads] = useState<CustomerLead[]>(() => loadCustomerLeads());
  const [reviews, setReviews] = useState<ReviewEntry[]>(() => loadReviewEntries());
  const [waitingOrders, setWaitingOrders] = useState<CrmOrder[]>(() => loadWaitingOrders());
  const [servicePrices, setServicePrices] = useState<Record<string, number>>(() =>
    loadServicePrices()
  );
  const [attendants, setAttendants] = useState<AttendantAccount[]>(() => loadAttendants());

  const [pricesSavedToast, setPricesSavedToast] = useState(false);
  const [search, setSearch] = useState('');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadCategory, setLeadCategory] = useState<'Todos' | LeadStatus>('Todos');
  const [editingLead, setEditingLead] = useState<CustomerLead | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [draggedOs, setDraggedOs] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<KanbanStage | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<CrmOrder | null>(null);
  const [cancelConfirmTarget, setCancelConfirmTarget] = useState<{
    order: CrmOrder;
    source: 'patio' | 'espera';
  } | null>(null);
  const [newOsOpen, setNewOsOpen] = useState(false);

  // New OS form state (supports multiple services)
  const [newClient, setNewClient] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newVehicle, setNewVehicle] = useState('');
  const [newColor, setNewColor] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newSize, setNewSize] = useState('SUV');
  const [newServices, setNewServices] = useState<string[]>([SERVICES[0].name]);
  const [customServiceInput, setCustomServiceInput] = useState('');
  const [newReviewRequest, setNewReviewRequest] = useState(false);
  const [newValue, setNewValue] = useState(() =>
    String(DEFAULT_SERVICE_PRICES[SERVICES[0].id] ?? 2500)
  );

  // Attendants management state (Owner only)
  const [newAttName, setNewAttName] = useState('');
  const [newAttEmail, setNewAttEmail] = useState('');
  const [newAttPassword, setNewAttPassword] = useState('');
  const [attError, setAttError] = useState('');

  const serverHydratedRef = useRef(false);

  useEffect(() => {
    let active = true;
    hydrateStoreFromServer().then((data) => {
      if (!active) return;
      if (data) {
        if (Array.isArray(data.orders)) setOrders(data.orders);
        if (Array.isArray(data.preBookings)) setPreBookings(data.preBookings);
        if (Array.isArray(data.quotes)) setQuotes(data.quotes);
        if (Array.isArray(data.leads)) setLeads(data.leads);
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (Array.isArray(data.waitingOrders)) setWaitingOrders(data.waitingOrders);
        if (data.prices) setServicePrices(data.prices);
        if (Array.isArray(data.attendants)) setAttendants(data.attendants);
        if (data.ownerProfile) {
          setOwnerProfile(data.ownerProfile);
          setOwnerNameInput(data.ownerProfile.name);
          setOwnerEmailInput(data.ownerProfile.email);
        }
      }
      setTimeout(() => {
        if (active) serverHydratedRef.current = true;
      }, 50);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'revisoes') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeTab]);

  useEffect(() => {
    saveCrmSession(sessionUser);
  }, [sessionUser]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    saveCrmOrders(orders);
  }, [orders]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    savePreBookings(preBookings);
  }, [preBookings]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    saveCustomerQuotes(quotes);
  }, [quotes]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    saveCustomerLeads(leads);
  }, [leads]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    saveReviewEntries(reviews);
  }, [reviews]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    saveWaitingOrders(waitingOrders);
  }, [waitingOrders]);

  useEffect(() => {
    if (!serverHydratedRef.current) return;
    saveServicePrices(servicePrices);
  }, [servicePrices]);

  // If an attendant logs in while an owner-only tab is active, reset to patio
  useEffect(() => {
    if (
      sessionUser?.role === 'attendant' &&
      (activeTab === 'atendentes' ||
        activeTab === 'precos' ||
        activeTab === 'edicao' ||
        activeTab === 'financeiro' ||
        activeTab === 'conta')
    ) {
      setActiveTab('patio');
    }
  }, [sessionUser, activeTab]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.client.toLowerCase().includes(q) ||
        o.vehicle.toLowerCase().includes(q) ||
        o.plate.toLowerCase().includes(q) ||
        o.os.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.client.toLowerCase().includes(q) ||
        item.vehicle.toLowerCase().includes(q) ||
        item.plate.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }, [quotes, search]);

  const filteredPreBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return preBookings;
    return preBookings.filter(
      (item) =>
        item.client.toLowerCase().includes(q) ||
        item.vehicle.toLowerCase().includes(q) ||
        item.plate.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }, [preBookings, search]);

  const filteredWaitingOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return waitingOrders;
    return waitingOrders.filter(
      (o) =>
        o.client.toLowerCase().includes(q) ||
        o.vehicle.toLowerCase().includes(q) ||
        o.plate.toLowerCase().includes(q) ||
        o.os.toLowerCase().includes(q)
    );
  }, [waitingOrders, search]);

  const carsInPatioCount = useMemo(
    () => orders.filter((o) => o.stage !== 'Pronto' && o.stage !== 'Agendado').length,
    [orders]
  );

  const totalRevenue = useMemo(
    () => orders.reduce((acc, o) => acc + o.value, 0),
    [orders]
  );

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return leads.filter((item) => {
      if (leadCategory !== 'Todos' && item.status !== leadCategory) return false;
      if (!q) return true;
      return (
        item.client.toLowerCase().includes(q) ||
        item.vehicle.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q) ||
        item.plate.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q)
      );
    });
  }, [leads, leadSearch, leadCategory]);

  const upsertLead = (entry: {
    client: string;
    phone: string;
    vehicle: string;
    color?: string;
    plate: string;
    services: string[];
    status: LeadStatus;
  }) => {
    const normPlate = entry.plate.trim().toUpperCase();
    const normPhone = entry.phone.replace(/\D/g, '');
    setLeads((prev) => {
      const existingIdx = prev.findIndex(
        (l) =>
          l.plate.trim().toUpperCase() === normPlate &&
          l.phone.replace(/\D/g, '') === normPhone
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          client: entry.client,
          vehicle: entry.vehicle,
          color: entry.color?.trim() || next[existingIdx].color || 'Não informada',
          services: entry.services,
          status: entry.status,
        };
        return next;
      }
      const created: CustomerLead = {
        id: `LEAD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        client: entry.client,
        phone: entry.phone,
        vehicle: entry.vehicle,
        color: entry.color?.trim() || 'Não informada',
        plate: normPlate,
        services: entry.services,
        status: entry.status,
        createdAt: todayIsoDate(),
      };
      return [created, ...prev];
    });
  };

  const ensureReviewFromOrder = (order: CrmOrder) => {
    if (!order.isReviewRequest && !hasReviewService(order.services)) return;
    setReviews((prev) => {
      if (prev.some((r) => r.os === order.os)) return prev;
      const entry: ReviewEntry = {
        id: `REV-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        os: order.os,
        client: order.client,
        phone: order.phone,
        vehicle: order.vehicle,
        color: order.color,
        plate: order.plate,
        services: order.services,
        value: order.value,
        startedAt: Date.now(),
      };
      return [entry, ...prev];
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    const result = await loginCrmUser(email, password);
    setLoggingIn(false);
    if (result.user) {
      setSessionUser(result.user);
      setActiveTab('patio');
      // Refresh state after login
      const fresh = await hydrateStoreFromServer();
      if (fresh) {
        setOrders(fresh.orders);
        setPreBookings(fresh.preBookings);
        setQuotes(fresh.quotes);
        if (Array.isArray(fresh.leads)) setLeads(fresh.leads);
        if (Array.isArray(fresh.reviews)) setReviews(fresh.reviews);
        if (Array.isArray(fresh.waitingOrders)) setWaitingOrders(fresh.waitingOrders);
        setServicePrices(fresh.prices);
        setAttendants(fresh.attendants);
        if (fresh.ownerProfile) {
          setOwnerProfile(fresh.ownerProfile);
          setOwnerNameInput(fresh.ownerProfile.name);
          setOwnerEmailInput(fresh.ownerProfile.email);
        }
      }
    } else {
      setLoginError(result.error || 'E-mail ou senha inválidos.');
    }
  };

  const handleLogout = () => {
    setSessionUser(null);
    setEmail('');
    setPassword('');
    setLoginError('');
  };

  const moveOrderToStage = (osCode: string, nextStage: KanbanStage) => {
    const targetOrder = orders.find((o) => o.os === osCode);
    setOrders((prev) =>
      prev.map((o) =>
        o.os === osCode
          ? {
              ...o,
              stage: nextStage,
            }
          : o
      )
    );
    if (selectedOrder?.os === osCode) {
      setSelectedOrder((prev) => (prev ? { ...prev, stage: nextStage } : null));
    }
    if (nextStage === 'Pronto' && targetOrder) {
      upsertLead({
        client: targetOrder.client,
        phone: targetOrder.phone,
        vehicle: targetOrder.vehicle,
        color: targetOrder.color,
        plate: targetOrder.plate,
        services: targetOrder.services,
        status: 'Finalizado',
      });
      ensureReviewFromOrder(targetOrder);
    }
  };

  const handleRemoveFromPatio = (order: CrmOrder) => {
    upsertLead({
      client: order.client,
      phone: order.phone,
      vehicle: order.vehicle,
      color: order.color,
      plate: order.plate,
      services: order.services,
      status: 'Finalizado',
    });
    ensureReviewFromOrder(order);
    setOrders((prev) => prev.filter((o) => o.os !== order.os));
    if (selectedOrder?.os === order.os) {
      setSelectedOrder(null);
    }
  };

  const handleCancelPatioOrder = (order: CrmOrder) => {
    setCancelConfirmTarget({ order, source: 'patio' });
  };

  const handleMoveToWaiting = (order: CrmOrder) => {
    setOrders((prev) => prev.filter((o) => o.os !== order.os));
    setWaitingOrders((prev) => [order, ...prev.filter((w) => w.os !== order.os)]);
    if (selectedOrder?.os === order.os) {
      setSelectedOrder(null);
    }
  };

  const handleMoveFromWaitingToPatio = (order: CrmOrder) => {
    setWaitingOrders((prev) => prev.filter((o) => o.os !== order.os));
    setOrders((prev) => [order, ...prev.filter((o) => o.os !== order.os)]);
    setActiveTab('patio');
  };

  const handleCancelWaitingOrder = (order: CrmOrder) => {
    setCancelConfirmTarget({ order, source: 'espera' });
  };

  const confirmCancelOrder = () => {
    if (!cancelConfirmTarget) return;
    const { order, source } = cancelConfirmTarget;
    if (source === 'patio') {
      setOrders((prev) => prev.filter((o) => o.os !== order.os));
    } else {
      setWaitingOrders((prev) => prev.filter((o) => o.os !== order.os));
    }
    if (selectedOrder?.os === order.os) {
      setSelectedOrder(null);
    }
    setCancelConfirmTarget(null);
  };

  const advanceStage = (order: CrmOrder) => {
    const idx = STAGES.indexOf(order.stage);
    if (idx < STAGES.length - 1) {
      moveOrderToStage(order.os, STAGES[idx + 1]);
    }
  };

  const toggleNewService = (serviceName: string) => {
    setNewServices((prev) => {
      const next = prev.includes(serviceName)
        ? prev.filter((s) => s !== serviceName)
        : [...prev, serviceName];
      const suggested = next.reduce(
        (sum, name) => sum + getServicePriceByName(name, servicePrices),
        0
      );
      if (suggested > 0) {
        setNewValue(String(suggested));
      }
      return next;
    });
  };

  const handleAddCustomService = () => {
    const trimmed = customServiceInput.trim();
    if (!trimmed) return;
    if (!newServices.includes(trimmed)) {
      setNewServices((prev) => [...prev, trimmed]);
    }
    setCustomServiceInput('');
  };

  const handleCreateOs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.trim() || !newVehicle.trim() || newServices.length === 0) return;
    const maxNum = orders.reduce((max, o) => {
      const m = Number(o.os.split('-')[1]);
      return Number.isFinite(m) && m > max ? m : max;
    }, 104);
    const created: CrmOrder = {
      os: `J85-${maxNum + 1}`,
      plate: (newPlate.trim() || 'GOI-0A00').toUpperCase(),
      vehicle: newVehicle.trim(),
      color: newColor.trim() || undefined,
      client: newClient.trim(),
      phone: newPhone.trim() || '(62) 99999-0000',
      size: newSize,
      stage: 'Agendado',
      services: newServices,
      value: Number(newValue) || 1500,
      photosCount: 0,
      intakeDate: 'Hoje · Recém-cadastrada',
      estimatedDelivery: 'A definir na vistoria',
      notes: 'OS criada pelo Painel do Pátio G30 Estética Automotiva.',
      createdDate: todayIsoDate(),
      isReviewRequest: newReviewRequest || hasReviewService(newServices),
    };
    setOrders((prev) => [created, ...prev]);
    upsertLead({
      client: created.client,
      phone: created.phone,
      vehicle: created.vehicle,
      color: created.color,
      plate: created.plate,
      services: created.services,
      status: 'Pátio',
    });
    setNewClient('');
    setNewPhone('');
    setNewVehicle('');
    setNewColor('');
    setNewPlate('');
    setNewServices([SERVICES[0].name]);
    setCustomServiceInput('');
    setNewReviewRequest(false);
    setNewOsOpen(false);
    setActiveTab('patio');
  };

  const handleApproveQuoteToPatio = (quote: CustomerQuote) => {
    const maxNum = orders.reduce((max, o) => {
      const m = Number(o.os.split('-')[1]);
      return Number.isFinite(m) && m > max ? m : max;
    }, 104);
    const created: CrmOrder = {
      os: `J85-${maxNum + 1}`,
      plate: quote.plate,
      vehicle: quote.vehicle,
      color: quote.color,
      client: quote.client,
      phone: quote.phone,
      size: quote.size,
      stage: 'Agendado',
      services: quote.services,
      value: quote.estimatedValue,
      photosCount: 0,
      intakeDate: `${quote.preferredDate} às ${quote.preferredTime}`,
      estimatedDelivery: 'Confirmar na entrada',
      notes:
        quote.notes ||
        (quote.levaTraz ? 'Solicitado Leva e Traz em Goiânia.' : 'Entrega presencial na Setor Bueno.'),
      createdDate: todayIsoDate(),
      isReviewRequest: Boolean(quote.isReviewRequest || hasReviewService(quote.services)),
    };
    setOrders((prev) => [created, ...prev]);
    upsertLead({
      client: quote.client,
      phone: quote.phone,
      vehicle: quote.vehicle,
      color: quote.color,
      plate: quote.plate,
      services: quote.services,
      status: 'Pátio',
    });
    setQuotes((prev) => prev.filter((q) => q.id !== quote.id));
    setActiveTab('patio');
  };

  const handleApproveQuoteToPre = (quote: CustomerQuote) => {
    const maxPre = preBookings.reduce((max, p) => {
      const m = Number(p.id.split('-')[1]);
      return Number.isFinite(m) && m > max ? m : max;
    }, 1);
    const createdPre: PreBooking = {
      id: `PRE-${String(maxPre + 1).padStart(2, '0')}`,
      client: quote.client,
      phone: quote.phone,
      vehicle: quote.vehicle,
      color: quote.color,
      plate: quote.plate,
      size: quote.size,
      services: quote.services,
      preferredDate: quote.preferredDate,
      preferredTime: quote.preferredTime,
      estimatedValue: quote.estimatedValue,
      levaTraz: quote.levaTraz,
      notes: quote.notes,
      isReviewRequest: Boolean(quote.isReviewRequest || hasReviewService(quote.services)),
    };
    setPreBookings((prev) => [createdPre, ...prev]);
    upsertLead({
      client: quote.client,
      phone: quote.phone,
      vehicle: quote.vehicle,
      color: quote.color,
      plate: quote.plate,
      services: quote.services,
      status: 'Pátio',
    });
    setQuotes((prev) => prev.filter((q) => q.id !== quote.id));
    setActiveTab('pre-agendados');
  };

  const handleDeleteQuote = (quoteId: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
  };

  const handleUpdateQuoteValue = (quoteId: string, value: number) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, estimatedValue: Math.max(0, value) } : q))
    );
  };

  const handleApprovePreBooking = (pre: PreBooking) => {
    const maxNum = orders.reduce((max, o) => {
      const m = Number(o.os.split('-')[1]);
      return Number.isFinite(m) && m > max ? m : max;
    }, 104);
    const created: CrmOrder = {
      os: `J85-${maxNum + 1}`,
      plate: pre.plate,
      vehicle: pre.vehicle,
      color: pre.color,
      client: pre.client,
      phone: pre.phone,
      size: pre.size,
      stage: 'Agendado',
      services: pre.services,
      value: pre.estimatedValue,
      photosCount: 0,
      intakeDate: `${pre.preferredDate} às ${pre.preferredTime}`,
      estimatedDelivery: 'Confirmar na entrada',
      notes:
        pre.notes ||
        (pre.levaTraz ? 'Solicitado Leva e Traz em Goiânia.' : 'Entrega presencial na Setor Bueno.'),
      createdDate: todayIsoDate(),
      isReviewRequest: Boolean(pre.isReviewRequest || hasReviewService(pre.services)),
    };
    setOrders((prev) => [created, ...prev]);
    upsertLead({
      client: pre.client,
      phone: pre.phone,
      vehicle: pre.vehicle,
      color: pre.color,
      plate: pre.plate,
      services: pre.services,
      status: 'Pátio',
    });
    setPreBookings((prev) => prev.filter((p) => p.id !== pre.id));
    setActiveTab('patio');
  };

  const handlePriceChange = (serviceId: string, value: string) => {
    const num = Math.max(0, Number(value) || 0);
    setServicePrices((prev) => ({ ...prev, [serviceId]: num }));
    setPricesSavedToast(true);
    setTimeout(() => setPricesSavedToast(false), 1600);
  };

  const handleCreateAttendant = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newAttName.trim();
    const em = newAttEmail.trim().toLowerCase();
    const pw = newAttPassword.trim();
    if (!name || !em || !pw) {
      setAttError('Preencha nome, e-mail de login e senha.');
      return;
    }
    const result = await createAttendantOnServer(name, em, pw);
    if (result.error) {
      setAttError(result.error);
      return;
    }
    if (result.attendants) {
      setAttendants(result.attendants);
    }
    setNewAttName('');
    setNewAttEmail('');
    setNewAttPassword('');
    setAttError('');
  };

  const toggleAttendantActive = async (attId: string) => {
    const updated = await toggleAttendantOnServer(attId);
    if (updated) setAttendants(updated);
  };

  const deleteAttendant = async (attId: string) => {
    const updated = await deleteAttendantOnServer(attId);
    if (updated) setAttendants(updated);
  };

  const handleUpdateOwnerAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextName = ownerNameInput.trim();
    const nextEmail = ownerEmailInput.trim().toLowerCase();
    if (!nextName || !nextEmail) {
      setOwnerSaveError('Preencha o nome e o e-mail de acesso.');
      setOwnerSaveMsg('');
      return;
    }
    if (ownerPasswordInput && ownerPasswordInput !== ownerPasswordConfirm) {
      setOwnerSaveError('A confirmação da nova senha não confere.');
      setOwnerSaveMsg('');
      return;
    }
    const result = await updateOwnerOnServer(
      nextName,
      nextEmail,
      ownerPasswordInput.trim() || undefined
    );
    if (result.error) {
      setOwnerSaveError(result.error);
      setOwnerSaveMsg('');
      return;
    }
    if (result.ownerProfile) {
      setOwnerProfile(result.ownerProfile);
      setSessionUser({
        id: result.ownerProfile.id,
        name: result.ownerProfile.name,
        email: result.ownerProfile.email,
        role: 'owner',
      });
    }
    setOwnerPasswordInput('');
    setOwnerPasswordConfirm('');
    setOwnerSaveError('');
    setOwnerSaveMsg('Login e senha do gerente atualizados com sucesso!');
    setTimeout(() => setOwnerSaveMsg(''), 3000);
  };

  if (!sessionUser) {
    return (
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-20">
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#33270B] bg-[#0D0B07] p-6 sm:p-8">
          <BorderBeam durationSec={9} />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <JuninLogo size="md" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A2B0A] bg-[#141007] px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#FCBA25]">
                <Lock className="h-3 w-3" />
                Acesso Interno
              </span>
            </div>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA]">
              Painel do Pátio G30
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#A89F95]">
              Entre com a conta de <strong>Gerente / Dono</strong> ou com o login de{' '}
              <strong>Atendente</strong> criado no painel.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#D1C0A6]">E-mail / Login</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@junin85.com.br"
                  className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/75 px-3.5 py-2.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#D1C0A6]">Senha</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#33270B] bg-black/75 px-3.5 py-2.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                />
              </div>

              {loginError && <p className="text-xs text-red-400">{loginError}</p>}

              <button
                type="submit"
                disabled={loggingIn}
                className="shiny-cta w-full py-3 text-xs font-semibold disabled:opacity-60"
              >
                <span className="shiny-cta-label">
                  {loggingIn ? 'Autenticando...' : 'Entrar no Painel →'}
                </span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 text-xs text-[#A89F95] hover:text-[#F5F1EA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao site</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const isOwner = sessionUser.role === 'owner';

  const SIDEBAR_ITEMS: {
    id: CrmTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    ownerOnly?: boolean;
  }[] = [
    { id: 'patio', label: 'Pátio', icon: LayoutGrid },
    { id: 'em-espera', label: 'Em espera', icon: PauseCircle, badge: waitingOrders.length || undefined },
    { id: 'orcamentos', label: 'Orçamentos de clientes', icon: FileText, badge: quotes.length || undefined },
    { id: 'pre-agendados', label: 'Pré-agendados', icon: Clock, badge: preBookings.length || undefined },
    { id: 'agenda', label: 'Agenda e Horários', icon: Calendar },
    { id: 'clientes', label: 'Clientes e Garagem', icon: Users },
    { id: 'revisoes', label: 'Revisões', icon: RefreshCw, badge: reviews.length || undefined },
    { id: 'dados-clientes', label: 'Dados dos clientes', icon: ClipboardList, badge: leads.length || undefined },
    { id: 'atendentes', label: 'Atendentes', icon: UserPlus, badge: attendants.length, ownerOnly: true },
    { id: 'precos', label: 'Tabela de Preços', icon: DollarSign, ownerOnly: true },
    { id: 'edicao', label: 'Edição do site', icon: Palette, ownerOnly: true },
    { id: 'financeiro', label: 'Resumo Financeiro', icon: BarChart3, ownerOnly: true },
    { id: 'conta', label: 'Minha Conta', icon: KeyRound, ownerOnly: true },
  ];

  const visibleSidebarItems = SIDEBAR_ITEMS.filter((item) => !item.ownerOnly || isOwner);

  return (
    <div className="flex min-h-screen bg-[#060504] text-[#F5F1EA]">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-[#241D0B] bg-[#090805] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          {/* Sidebar Brand */}
          <div className="flex items-center justify-between border-b border-[#241D0B] px-4 py-4">
            <button
              type="button"
              onClick={() => setActiveTab('patio')}
              className="text-left"
            >
              <JuninLogo size="sm" />
              <p className="mt-1 pl-10 font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25]">
                {isOwner ? 'Gerência / Dono' : `Atendente · ${sessionUser.name.split(' ')[0]}`}
              </p>
            </button>
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMobileNavOpen(false)}
              className="rounded-lg p-1.5 text-[#A89F95] hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1 p-3">
            {visibleSidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'border border-[#FCBA25]/45 bg-[#211907] text-[#F5F1EA]'
                      : 'border border-transparent text-[#A89F95] hover:bg-[#141007] hover:text-[#F5F1EA]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-[#FCBA25]' : 'text-[#A89F95]'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FCBA25] px-1.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-black">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Actions */}
        <div className="space-y-2 border-t border-[#241D0B] p-3">
          <div className="rounded-xl border border-[#241D0B] bg-black/50 px-3 py-2">
            <p className="truncate text-xs font-semibold text-[#F5F1EA]">{sessionUser.name}</p>
            <p className="truncate font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
              {sessionUser.email}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#FCBA25] transition-colors hover:bg-[#141007]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sair / Trocar conta</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/agendar')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#A89F95] transition-colors hover:bg-[#141007] hover:text-[#F5F1EA]"
          >
            <Plus className="h-3.5 w-3.5 text-[#FCBA25]" />
            <span>Agendamento público</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#A89F95] transition-colors hover:bg-[#141007] hover:text-[#F5F1EA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar ao site</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex flex-col justify-between gap-4 border-b border-[#241D0B] bg-[#080705] px-4 py-4 sm:px-6 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Abrir menu do painel"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#3A2B0A] bg-[#141007] text-[#F5F1EA] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[#D1C0A6]">
                G30 Estética Automotiva · {isOwner ? 'Visão do Dono' : `Atendente: ${sessionUser.name}`}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-xl text-[#F5F1EA] sm:text-2xl">
                {activeTab === 'patio' && 'PAINEL DO PÁTIO'}
                {activeTab === 'em-espera' && 'VEÍCULOS EM ESPERA'}
                {activeTab === 'orcamentos' && 'ORÇAMENTOS DE CLIENTES'}
                {activeTab === 'pre-agendados' && 'PRÉ-AGENDADOS'}
                {activeTab === 'agenda' && 'AGENDA E HORÁRIOS'}
                {activeTab === 'clientes' && 'CLIENTES E GARAGEM'}
                {activeTab === 'revisoes' && 'REVISÕES'}
                {activeTab === 'atendentes' && 'CONTAS DE ATENDENTES'}
                {activeTab === 'dados-clientes' && 'DADOS DOS CLIENTES'}
                {activeTab === 'precos' && 'TABELA DE PREÇOS'}
                {activeTab === 'edicao' && 'EDIÇÃO DO SITE'}
                {activeTab === 'financeiro' && 'RESUMO FINANCEIRO'}
                {activeTab === 'conta' && 'MINHA CONTA (GERENTE)'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A89F95]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cliente, modelo ou placa..."
                className="w-full rounded-xl border border-[#2C220D] bg-[#0D0B07] py-2 pl-9 pr-3 text-xs text-[#F5F1EA] placeholder-[#A89F95]/70 outline-none focus:border-[#FCBA25]"
              />
            </div>

            <button
              type="button"
              onClick={() => setNewOsOpen(true)}
              className="shiny-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <span className="shiny-cta-label inline-flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Nova OS
              </span>
            </button>
          </div>
        </header>

        {/* Main Body */}
        <div className="flex-1 overflow-x-hidden p-4 sm:p-6">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-[#241D0B] bg-[#0C0A06] p-4">
              <p className="text-[11px] text-[#A89F95]">Carros no pátio</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA]">
                {carsInPatioCount}
              </p>
              <p className="mt-1 text-[11px] text-[#A89F95]">Confirmados antes da entrega</p>
            </div>

            <div className="rounded-xl border border-[#241D0B] bg-[#0C0A06] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-[#A89F95]">Orçamentos / Pré-agendados</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('orcamentos')}
                  className="font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[#FCBA25] hover:underline"
                >
                  Abrir
                </button>
              </div>
              <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[#FCBA25]">
                {quotes.length} / {preBookings.length}
              </p>
              <p className="mt-1 text-[11px] text-[#A89F95]">
                Orçamentos de clientes · Pré-agendados
              </p>
            </div>

            <div className="rounded-xl border border-[#241D0B] bg-[#0C0A06] p-4">
              <p className="text-[11px] text-[#A89F95]">Faturamento estimado</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[#F5F1EA]">
                {formatBRL(totalRevenue)}
              </p>
              <p className="mt-1 text-[11px] text-[#A89F95]">Soma das OS registradas</p>
            </div>

            <div className="rounded-xl border border-[#241D0B] bg-[#0C0A06] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-[#A89F95]">Revisões em andamento</p>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                  Pós-serviço
                </span>
              </div>
              <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[#FCBA25]">
                {reviews.length}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('revisoes')}
                className="mt-1 text-[11px] text-[#D1C0A6] hover:text-[#FCBA25]"
              >
                Ver aba Revisões →
              </button>
            </div>
          </div>

          {/* TAB: KANBAN PÁTIO */}
          {activeTab === 'patio' && (
            <div className="mt-6">
              <p className="mb-3 flex items-center gap-2 text-[11px] text-[#A89F95]">
                <GripVertical className="h-3.5 w-3.5 text-[#FCBA25]" />
                <span>
                  Arraste os cards entre colunas para atualizar a etapa (ou clique em &quot;Avançar
                  etapa&quot;).
                </span>
              </p>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-5">
                {STAGES.map((stage) => {
                  const stageOrders = filteredOrders.filter((o) => o.stage === stage);
                  const isDropTarget = dragOverStage === stage;

                  return (
                    <div
                      key={stage}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverStage(stage);
                      }}
                      onDragLeave={() => setDragOverStage(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverStage(null);
                        if (draggedOs) {
                          moveOrderToStage(draggedOs, stage);
                          setDraggedOs(null);
                        }
                      }}
                      className={`flex min-h-[340px] flex-col rounded-xl border p-3 transition-colors ${
                        isDropTarget
                          ? 'border-[#FCBA25] bg-[#171207]'
                          : 'border-[#241D0B] bg-[#0A0906]'
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-[#241D0B] pb-2.5">
                        <span className="text-xs font-semibold text-[#F5F1EA]">{stage}</span>
                        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                          {String(stageOrders.length).padStart(2, '0')}
                        </span>
                      </div>

                      {stageOrders.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#241D0B] p-4 text-center text-[11px] text-[#A89F95]/70">
                          Nenhum veículo nesta etapa
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {stageOrders.map((order) => {
                            const isLast = order.stage === 'Pronto';
                            return (
                              <div
                                key={order.os}
                                draggable
                                onDragStart={() => setDraggedOs(order.os)}
                                onDragEnd={() => {
                                  setDraggedOs(null);
                                  setDragOverStage(null);
                                }}
                                className="group cursor-grab rounded-xl border border-[#2C220D] bg-[#100D08] p-3.5 transition-colors hover:border-[#FCBA25]/55 active:cursor-grabbing"
                              >
                                <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                                  <span className="inline-flex items-center gap-1">
                                    <GripVertical className="h-3 w-3 text-[#FCBA25]/70" />
                                    <span className="text-[#D1C0A6]">{order.os}</span>
                                  </span>
                                  <span>{order.plate}</span>
                                </div>

                                <h3 className="mt-2 text-xs font-bold text-[#F5F1EA]">
                                  {order.vehicle}
                                  {order.color ? ` · ${order.color}` : ''}
                                </h3>
                                <p className="text-[11px] text-[#A89F95]">{order.client}</p>
                                {(order.isReviewRequest || hasReviewService(order.services)) && (
                                  <span className="mt-1 inline-block rounded-full border border-[#FCBA25]/45 bg-[#211907] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.12em] text-[#FCBA25]">
                                    Pedido de Revisão
                                  </span>
                                )}

                                <div className="mt-2.5 space-y-1">
                                  {order.services.map((srv) => (
                                    <div
                                      key={srv}
                                      className="truncate rounded-md border border-[#261E0C] bg-black/55 px-2 py-1 text-[10px] text-[#D1C0A6]"
                                    >
                                      {srv}
                                    </div>
                                  ))}
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[#A89F95]">
                                    <span className="truncate">{order.size}</span>
                                    <span className="shrink-0">·</span>
                                    <Camera className="h-3 w-3 shrink-0" />
                                    <span className="shrink-0">{order.photosCount}</span>
                                  </span>
                                  <span className="shrink-0 font-[family-name:var(--font-mono)] font-semibold text-[#F5F1EA]">
                                    {formatBRL(order.value)}
                                  </span>
                                </div>

                                <div className="mt-3 space-y-1.5">
                                  {isLast ? (
                                    <>
                                      <div className="flex items-center justify-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 py-1.5 text-[11px] font-medium text-emerald-300">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        <span>Pronto para entrega</span>
                                      </div>
                                      <a
                                        href={buildDirectWhatsAppUrl(
                                          order.phone,
                                          `Olá ${order.client}! Aqui é da G30 Estética Automotiva. Seu veículo ${order.vehicle} (${order.plate}) já está pronto para retirada!`
                                        )}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex w-full items-center justify-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-500/15 py-1.5 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500 hover:text-black"
                                      >
                                        <MessageCircle className="h-3.5 w-3.5" />
                                        <span>Avisar para o cliente</span>
                                      </a>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveFromPatio(order)}
                                        className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#FCBA25]/45 bg-[#231A07] py-1.5 text-[11px] font-semibold text-[#FCBA25] transition-colors hover:bg-[#FCBA25] hover:text-black"
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Retirar do pátio</span>
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => advanceStage(order)}
                                      className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#FCBA25]/50 bg-[#231A07] py-1.5 text-[11px] font-semibold text-[#F5F1EA] transition-colors hover:bg-[#FCBA25] hover:text-black"
                                    >
                                      <span>Avançar etapa</span>
                                      <ArrowRight className="h-3 w-3" />
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => setSelectedOrder(order)}
                                    className="w-full rounded-full border border-[#2C220D] bg-black/60 py-1.5 text-[11px] font-medium text-[#D1C0A6] transition-colors hover:border-[#FCBA25]/50 hover:text-[#F5F1EA]"
                                  >
                                    Abrir ficha
                                  </button>

                                  <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleMoveToWaiting(order)}
                                      className="rounded-full border border-[#2C220D] bg-black/60 py-1 text-[10px] font-medium text-[#D1C0A6] transition-colors hover:border-[#FCBA25]/60 hover:text-[#FCBA25]"
                                    >
                                      Em espera
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleCancelPatioOrder(order)}
                                      className="rounded-full border border-[#2C220D] bg-black/60 py-1 text-[10px] font-medium text-[#A89F95] transition-colors hover:border-red-500/50 hover:text-red-400"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: EM ESPERA */}
          {activeTab === 'em-espera' && (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-4">
                <p className="text-xs font-semibold text-[#F5F1EA]">
                  Veículos em espera fora do Pátio
                </p>
                <p className="text-[11px] text-[#A89F95]">
                  Mova um veículo do Pátio para cá quando precisar liberar vaga, volte para o Pátio
                  quando retomar ou cancele o serviço.
                </p>
              </div>

              {filteredWaitingOrders.length === 0 ? (
                <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-8 text-center text-sm text-[#A89F95]">
                  Nenhum veículo em espera no momento.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredWaitingOrders.map((order) => (
                    <div
                      key={order.os}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#33270B] bg-[#0D0B07] p-5 lg:flex-row lg:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#FCBA25]/20 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#FCBA25]">
                            {order.os}
                          </span>
                          <span className="text-sm font-bold text-[#F5F1EA]">
                            {order.vehicle}
                            {order.color ? ` (${order.color})` : ''} · {order.plate}
                          </span>
                          <span className="rounded-full border border-[#2C220D] bg-black/60 px-2 py-0.5 text-[10px] text-[#A89F95]">
                            {order.stage}
                          </span>
                        </div>
                        <p className="text-xs text-[#A89F95]">
                          Cliente: <strong className="text-[#F5F1EA]">{order.client}</strong> ·{' '}
                          {order.phone} · {formatBRL(order.value)}
                        </p>
                        <p className="text-xs text-[#D1C0A6]">{order.services.join(' + ')}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleMoveFromWaitingToPatio(order)}
                          className="shiny-cta px-4 py-2 text-xs font-semibold"
                        >
                          <span className="shiny-cta-label">Voltar ao Pátio →</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancelWaitingOrder(order)}
                          className="rounded-xl border border-[#2C220D] bg-black/60 px-3.5 py-2 text-xs font-medium text-[#A89F95] transition-colors hover:border-red-500/50 hover:text-red-400"
                        >
                          Cancelar serviço
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: ORÇAMENTOS DE CLIENTES */}
          {activeTab === 'orcamentos' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#F5F1EA]">
                    Solicitações recebidas pelo site (/agendar)
                  </p>
                  <p className="text-[11px] text-[#A89F95]">
                    Aprove um orçamento para enviá-lo para Pré-agendados e, em seguida, para o Pátio.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A89F95]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por nome, placa ou modelo..."
                    className="w-full rounded-xl border border-[#2C220D] bg-black/75 py-2 pl-9 pr-3 text-xs text-[#F5F1EA] placeholder-[#A89F95]/70 outline-none focus:border-[#FCBA25]"
                  />
                </div>
              </div>

              {filteredQuotes.length === 0 ? (
                <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-8 text-center text-sm text-[#A89F95]">
                  Nenhum orçamento encontrado.
                </div>
              ) : (
                filteredQuotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#33270B] bg-[#0D0B07] p-5 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#FCBA25]/20 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#FCBA25]">
                          {quote.id}
                        </span>
                        <span className="text-sm font-bold text-[#F5F1EA]">
                          {quote.vehicle}
                          {quote.color ? ` (${quote.color})` : ''} · {quote.plate}
                        </span>
                        <span className="rounded-full border border-[#2C220D] bg-black/60 px-2 py-0.5 text-[10px] text-[#A89F95]">
                          {quote.size}
                        </span>
                        {quote.levaTraz && (
                          <span className="rounded-full border border-[#3A2B0A] bg-[#161107] px-2 py-0.5 text-[10px] text-[#FCBA25]">
                            Leva e Traz
                          </span>
                        )}
                        {(quote.isReviewRequest || hasReviewService(quote.services)) && (
                          <span className="rounded-full border border-[#FCBA25]/45 bg-[#211907] px-2 py-0.5 text-[10px] font-semibold text-[#FCBA25]">
                            Pedido de Revisão
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#A89F95]">
                        Cliente: <strong className="text-[#F5F1EA]">{quote.client}</strong> ·{' '}
                        {quote.phone} · {quote.preferredDate} às {quote.preferredTime} ·{' '}
                        <span className="text-[#D1C0A6]">{quote.createdAt}</span>
                      </p>
                      <p className="text-xs text-[#D1C0A6]">{quote.services.join(' + ')}</p>
                      {quote.notes && (
                        <p className="text-[11px] italic text-[#A89F95]">Obs.: {quote.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center gap-1.5 rounded-xl border border-[#2C220D] bg-black/60 px-2.5 py-1.5">
                        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#A89F95]">
                          R$
                        </span>
                        <input
                          type="number"
                          value={quote.estimatedValue}
                          onChange={(e) =>
                            handleUpdateQuoteValue(quote.id, Number(e.target.value) || 0)
                          }
                          aria-label={`Valor do orçamento ${quote.id}`}
                          className="w-20 bg-transparent font-[family-name:var(--font-mono)] text-xs font-semibold text-[#FCBA25] outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApproveQuoteToPatio(quote)}
                        className="shiny-cta px-4 py-2 text-xs font-semibold"
                      >
                        <span className="shiny-cta-label">Aceitar → Pátio</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApproveQuoteToPre(quote)}
                        className="rounded-full border border-[#3A2B0A] bg-[#161107] px-3.5 py-2 text-xs font-medium text-[#D1C0A6] transition-colors hover:border-[#FCBA25] hover:text-[#FCBA25]"
                      >
                        Pré-agendar
                      </button>

                      <button
                        type="button"
                        aria-label={`Remover orçamento ${quote.id}`}
                        onClick={() => handleDeleteQuote(quote.id)}
                        className="rounded-xl border border-[#2C220D] bg-black/60 p-2 text-[#A89F95] transition-colors hover:border-red-500/50 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: PRÉ-AGENDADOS */}
          {activeTab === 'pre-agendados' && (
            <div className="mt-6 space-y-3">
              {filteredPreBookings.length === 0 ? (
                <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-8 text-center text-sm text-[#A89F95]">
                  Nenhum pré-agendamento pendente no momento.
                </div>
              ) : (
                filteredPreBookings.map((pre) => (
                  <div
                    key={pre.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#33270B] bg-[#0D0B07] p-5 md:flex-row md:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#FCBA25]/20 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#FCBA25]">
                          {pre.id}
                        </span>
                        <span className="text-sm font-bold text-[#F5F1EA]">
                          {pre.vehicle} · {pre.plate}
                        </span>
                        {pre.levaTraz && (
                          <span className="rounded-full border border-[#3A2B0A] bg-[#161107] px-2 py-0.5 text-[10px] text-[#D1C0A6]">
                            Leva e Traz
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#A89F95]">
                        Cliente: <strong className="text-[#F5F1EA]">{pre.client}</strong> ·{' '}
                        {pre.phone} · {pre.preferredDate} às {pre.preferredTime}
                      </p>
                      <p className="text-xs text-[#D1C0A6]">{pre.services.join(' + ')}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-[#FCBA25]">
                        {formatBRL(pre.estimatedValue)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApprovePreBooking(pre)}
                        className="shiny-cta px-4 py-2 text-xs font-semibold"
                      >
                        <span className="shiny-cta-label">Aprovar para o Pátio →</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: AGENDA E HORÁRIOS */}
          {activeTab === 'agenda' && (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {TIME_SLOTS.map((slot, idx) => {
                const assigned = orders[idx % orders.length];
                return (
                  <div
                    key={slot.time}
                    className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-display)] text-lg text-[#FCBA25]">
                        {slot.time}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                        {slot.period}
                      </span>
                    </div>
                    {idx < orders.length ? (
                      <div className="mt-3 rounded-xl border border-[#2C220D] bg-black/50 p-3">
                        <p className="text-xs font-semibold text-[#F5F1EA]">{assigned.vehicle}</p>
                        <p className="text-[11px] text-[#A89F95]">
                          {assigned.client} · {assigned.os}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-3 rounded-xl border border-dashed border-[#241D0B] p-3 text-[11px] text-[#A89F95]">
                        Horário disponível na Setor Bueno
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB: CLIENTES E GARAGEM */}
          {activeTab === 'clientes' && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#241D0B] bg-[#0C0A06]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#241D0B] bg-[#120E07] font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[#D1C0A6]">
                    <tr>
                      <th className="px-4 py-3">OS</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Veículo</th>
                      <th className="px-4 py-3">Placa</th>
                      <th className="px-4 py-3">Etapa</th>
                      <th className="px-4 py-3 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E1709]">
                    {filteredOrders.map((o) => (
                      <tr key={o.os} className="hover:bg-[#141007]">
                        <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-[#FCBA25]">
                          {o.os}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#F5F1EA]">{o.client}</td>
                        <td className="px-4 py-3 text-[#D1C0A6]">
                          {o.vehicle}
                          {o.color ? ` · ${o.color}` : ''}
                        </td>
                        <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-[#A89F95]">
                          {o.plate}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full border border-[#3A2B0A] bg-[#181207] px-2.5 py-0.5 text-[10px] text-[#FCBA25]">
                            {o.stage}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-[family-name:var(--font-mono)] text-[#F5F1EA]">
                          {formatBRL(o.value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: REVISÕES */}
          {activeTab === 'revisoes' && (
            <div className="mt-6 space-y-3">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-8 text-center text-sm text-[#A89F95]">
                  Nenhum veículo em revisão no momento. Quando um orçamento marcado com{' '}
                  <strong className="text-[#FCBA25]">Pedido de Revisão</strong> for finalizado no
                  Pátio, ele aparecerá aqui com o tempo corrido.
                </div>
              ) : (
                reviews.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#33270B] bg-[#0D0B07] p-5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#FCBA25]/45 bg-[#211907] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#FCBA25]">
                          Tempo corrido: {formatElapsed(item.startedAt, nowMs)}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                          {item.os} · {item.plate}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#F5F1EA]">
                        {item.client} · {item.vehicle}
                        {item.color ? ` (${item.color})` : ''}
                      </h3>
                      <p className="text-xs text-[#D1C0A6]">
                        {item.services.join(' + ')} · {item.phone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildDirectWhatsAppUrl(
                          item.phone,
                          `Olá ${item.client}! Aqui é da G30 Estética Automotiva. Sobre a revisão do seu ${item.vehicle} (${item.plate}):`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="shiny-cta inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
                      >
                        <span className="shiny-cta-label inline-flex items-center gap-1.5">
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          setReviews((prev) => prev.filter((r) => r.id !== item.id))
                        }
                        className="rounded-xl border border-[#2C220D] bg-black/60 px-3 py-2 text-xs text-[#A89F95] transition-colors hover:border-[#FCBA25] hover:text-[#F5F1EA]"
                      >
                        Concluir revisão
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* OWNER ONLY TAB: ATENDENTES */}
          {activeTab === 'atendentes' && isOwner && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Create Attendant Form */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#33270B] bg-[#0D0B07] p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-lg text-[#F5F1EA]">
                    Criar conta de atendente
                  </h2>
                  <p className="mt-1 text-xs text-[#A89F95]">
                    Cada atendente entra com o próprio e-mail e senha. Todas as OS iniciadas ou
                    movidas por ele ficam registradas no relatório do gerente.
                  </p>

                  <form onSubmit={handleCreateAttendant} className="mt-5 space-y-3.5">
                    <div>
                      <label className="block text-xs text-[#D1C0A6]">Nome do atendente *</label>
                      <input
                        required
                        value={newAttName}
                        onChange={(e) => setNewAttName(e.target.value)}
                        placeholder="Ex.: Carlos Eduardo"
                        className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#D1C0A6]">E-mail / Login *</label>
                      <input
                        type="email"
                        required
                        value={newAttEmail}
                        onChange={(e) => setNewAttEmail(e.target.value)}
                        placeholder="carlos@junin85.com.br"
                        className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#D1C0A6]">Senha de acesso *</label>
                      <input
                        type="text"
                        required
                        value={newAttPassword}
                        onChange={(e) => setNewAttPassword(e.target.value)}
                        placeholder="Mínimo 4 caracteres"
                        className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                      />
                    </div>

                    {attError && <p className="text-xs text-red-400">{attError}</p>}

                    <button type="submit" className="shiny-cta w-full py-2.5 text-xs font-semibold">
                      <span className="shiny-cta-label">Criar login de atendente →</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Attendants List */}
              <div className="space-y-3 lg:col-span-7">
                {attendants.map((att) => {
                  return (
                    <div
                      key={att.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2C220D] bg-[#0D0B07] p-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4 text-[#FCBA25]" />
                          <span className="text-sm font-bold text-[#F5F1EA]">{att.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] ${
                              att.active
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-red-500/15 text-red-300'
                            }`}
                          >
                            {att.active ? 'Ativo' : 'Desativado'}
                          </span>
                        </div>
                        <p className="font-[family-name:var(--font-mono)] text-xs text-[#D1C0A6]">
                          Login: {att.email}
                        </p>
                        <p className="text-xs text-[#A89F95]">
                          Criado em {att.createdAt}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleAttendantActive(att.id)}
                          className="rounded-xl border border-[#3A2B0A] bg-[#141007] px-3 py-1.5 text-xs text-[#D1C0A6] hover:border-[#FCBA25]"
                        >
                          {att.active ? 'Desativar' : 'Ativar'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Excluir ${att.name}`}
                          onClick={() => deleteAttendant(att.id)}
                          className="rounded-xl border border-[#2C220D] bg-black/60 p-2 text-[#A89F95] hover:border-red-500/50 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: DADOS DOS CLIENTES (LEADS — ACESSÍVEL PARA DONO E ATENDENTE) */}
          {activeTab === 'dados-clientes' && (
            <div className="mt-6 space-y-4">
              <div className="space-y-4 rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold text-[#F5F1EA]">
                      Leads e Dados dos Clientes
                    </p>
                    <p className="text-[11px] text-[#A89F95]">
                      Acompanhe os clientes desde o orçamento até o pátio e finalização, edite ou
                      chame direto no WhatsApp.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-80">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A89F95]" />
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Buscar por nome, modelo, cor ou placa..."
                      className="w-full rounded-xl border border-[#2C220D] bg-black/75 py-2 pl-9 pr-3 text-xs text-[#F5F1EA] placeholder-[#A89F95]/70 outline-none focus:border-[#FCBA25]"
                    />
                  </div>
                </div>

                {/* Category Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  {(['Todos', 'Orçamento', 'Pátio', 'Finalizado'] as const).map((cat) => {
                    const count =
                      cat === 'Todos'
                        ? leads.length
                        : leads.filter((l) => l.status === cat).length;
                    const active = leadCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setLeadCategory(cat)}
                        className={`rounded-full border px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] transition-colors ${
                          active
                            ? 'border-[#FCBA25] bg-[#FCBA25] font-bold text-black'
                            : 'border-[#2C220D] bg-black/60 text-[#D1C0A6] hover:border-[#FCBA25]/60'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredLeads.length === 0 ? (
                <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-8 text-center text-sm text-[#A89F95]">
                  Nenhum cliente encontrado nesta categoria.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {filteredLeads.map((lead) => {
                    const isEditing = editingLead?.id === lead.id;
                    return (
                      <div
                        key={lead.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#33270B] bg-[#0D0B07] p-5"
                      >
                        {isEditing && editingLead ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[#FCBA25]">
                                Editando dados do cliente
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingLead(null)}
                                className="text-xs text-[#A89F95] hover:text-white"
                              >
                                Cancelar
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5 text-xs">
                              <div>
                                <label className="block text-[10px] text-[#A89F95]">Nome</label>
                                <input
                                  value={editingLead.client}
                                  onChange={(e) =>
                                    setEditingLead({ ...editingLead, client: e.target.value })
                                  }
                                  className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-2.5 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-[#A89F95]">Telefone</label>
                                <input
                                  value={editingLead.phone}
                                  onChange={(e) =>
                                    setEditingLead({ ...editingLead, phone: e.target.value })
                                  }
                                  className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-2.5 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-[#A89F95]">Modelo</label>
                                <input
                                  value={editingLead.vehicle}
                                  onChange={(e) =>
                                    setEditingLead({ ...editingLead, vehicle: e.target.value })
                                  }
                                  className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-2.5 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-[#A89F95]">Cor</label>
                                <input
                                  value={editingLead.color}
                                  onChange={(e) =>
                                    setEditingLead({ ...editingLead, color: e.target.value })
                                  }
                                  className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-2.5 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-[#A89F95]">Placa</label>
                                <input
                                  value={editingLead.plate}
                                  onChange={(e) =>
                                    setEditingLead({
                                      ...editingLead,
                                      plate: e.target.value.toUpperCase(),
                                    })
                                  }
                                  className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-[#A89F95]">
                                  Categoria
                                </label>
                                <select
                                  value={editingLead.status}
                                  onChange={(e) =>
                                    setEditingLead({
                                      ...editingLead,
                                      status: e.target.value as LeadStatus,
                                    })
                                  }
                                  className="mt-1 w-full rounded-lg border border-[#2C220D] bg-black/75 px-2.5 py-1.5 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                                >
                                  <option value="Orçamento">Orçamento</option>
                                  <option value="Pátio">Pátio</option>
                                  <option value="Finalizado">Finalizado</option>
                                </select>
                              </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setLeads((prev) =>
                                    prev.map((l) => (l.id === editingLead.id ? editingLead : l))
                                  );
                                  setEditingLead(null);
                                }}
                                className="shiny-cta px-4 py-1.5 text-xs font-semibold"
                              >
                                <span className="shiny-cta-label">Salvar alterações</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-sm font-bold text-[#F5F1EA]">{lead.client}</h3>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] ${
                                    lead.status === 'Finalizado'
                                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                      : lead.status === 'Pátio'
                                        ? 'border-[#FCBA25]/45 bg-[#211907] text-[#FCBA25]'
                                        : 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                                  }`}
                                >
                                  {lead.status}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                                <div className="rounded-lg border border-[#241D0B] bg-black/50 px-3 py-2">
                                  <span className="block text-[10px] text-[#A89F95]">Modelo</span>
                                  <span className="font-medium text-[#F5F1EA]">{lead.vehicle}</span>
                                </div>
                                <div className="rounded-lg border border-[#241D0B] bg-black/50 px-3 py-2">
                                  <span className="block text-[10px] text-[#A89F95]">Cor</span>
                                  <span className="font-medium text-[#F5F1EA]">{lead.color}</span>
                                </div>
                                <div className="rounded-lg border border-[#241D0B] bg-black/50 px-3 py-2">
                                  <span className="block text-[10px] text-[#A89F95]">Placa</span>
                                  <span className="font-[family-name:var(--font-mono)] font-semibold text-[#FCBA25]">
                                    {lead.plate}
                                  </span>
                                </div>
                                <div className="rounded-lg border border-[#241D0B] bg-black/50 px-3 py-2">
                                  <span className="block text-[10px] text-[#A89F95]">Telefone</span>
                                  <span className="font-[family-name:var(--font-mono)] text-[#D1C0A6]">
                                    {lead.phone}
                                  </span>
                                </div>
                              </div>

                              <p className="pt-1 text-[11px] text-[#A89F95]">
                                {lead.services.join(' + ')}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#241D0B] pt-3">
                              <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A89F95]">
                                {lead.createdAt}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label={`Editar ${lead.client}`}
                                  onClick={() => setEditingLead({ ...lead })}
                                  className="rounded-xl border border-[#2C220D] bg-black/60 p-2 text-[#D1C0A6] transition-colors hover:border-[#FCBA25] hover:text-[#FCBA25]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remover ${lead.client}`}
                                  onClick={() =>
                                    setLeads((prev) => prev.filter((l) => l.id !== lead.id))
                                  }
                                  className="rounded-xl border border-[#2C220D] bg-black/60 p-2 text-[#A89F95] transition-colors hover:border-red-500/50 hover:text-red-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                                <a
                                  href={buildDirectWhatsAppUrl(lead.phone)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="shiny-cta inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
                                >
                                  <span className="shiny-cta-label inline-flex items-center gap-1.5">
                                    <MessageCircle className="h-3.5 w-3.5" />
                                    WhatsApp
                                  </span>
                                </a>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* OWNER ONLY TAB: TABELA DE PREÇOS */}
          {activeTab === 'precos' && isOwner && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#F5F1EA]">
                    Valores pré-definidos para montagem de orçamento (/agendar)
                  </p>
                  <p className="text-[11px] text-[#A89F95]">
                    Qualquer alteração aqui atualiza na hora os valores exibidos ao cliente na página de orçamento.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {pricesSavedToast && (
                    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] text-emerald-300">
                      Salvo!
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setServicePrices({ ...DEFAULT_SERVICE_PRICES });
                      setPricesSavedToast(true);
                      setTimeout(() => setPricesSavedToast(false), 1600);
                    }}
                    className="rounded-full border border-[#3A2B0A] bg-[#141007] px-3.5 py-1.5 text-xs text-[#D1C0A6] hover:border-[#FCBA25]"
                  >
                    Restaurar padrão
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {SERVICES.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#2C220D] bg-[#0D0B07] p-4"
                  >
                    <div className="min-w-0">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25]">
                        {srv.code} · {srv.category}
                      </span>
                      <p className="truncate text-xs font-semibold text-[#F5F1EA]">{srv.name}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#3A2B0A] bg-black/75 px-3 py-2">
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[#A89F95]">
                        R$
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={servicePrices[srv.id] ?? DEFAULT_SERVICE_PRICES[srv.id] ?? 0}
                        onChange={(e) => handlePriceChange(srv.id, e.target.value)}
                        aria-label={`Preço de ${srv.name}`}
                        className="w-20 bg-transparent text-right font-[family-name:var(--font-mono)] text-xs font-semibold text-[#FCBA25] outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* OWNER ONLY TAB: EDIÇÃO DO SITE */}
          {activeTab === 'edicao' && isOwner && <SiteEditorPanel />}

          {/* OWNER ONLY TAB: RESUMO FINANCEIRO */}
          {activeTab === 'financeiro' && isOwner && (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-6">
                <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-[#FCBA25]">
                  Distribuição por etapa
                </p>
                <div className="mt-4 space-y-3">
                  {STAGES.map((st) => {
                    const sum = orders
                      .filter((o) => o.stage === st)
                      .reduce((a, b) => a + b.value, 0);
                    const pct = totalRevenue ? Math.round((sum / totalRevenue) * 100) : 0;
                    return (
                      <div key={st}>
                        <div className="flex justify-between text-xs">
                          <span className="text-[#D1C0A6]">{st}</span>
                          <span className="font-[family-name:var(--font-mono)] text-[#F5F1EA]">
                            {formatBRL(sum)} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#1C1609]">
                          <div
                            className="h-full bg-[#FCBA25]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#241D0B] bg-[#0C0A06] p-6">
                <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-[#FCBA25]">
                  Ticket médio no pátio
                </p>
                <p className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[#F5F1EA]">
                  {formatBRL(orders.length ? Math.round(totalRevenue / orders.length) : 0)}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#A89F95]">
                  Baseado em {orders.length} ordens de serviço ativas na unidade Setor Bueno, Setor
                  Marista.
                </p>
                <p className="mt-4 font-[family-name:var(--font-mono)] text-[11px] text-[#D1C0A6]">
                  * Valores demonstrativos para simulação do fluxo operacional.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

          {/* OWNER ONLY TAB: MINHA CONTA (ALTERAR LOGIN E SENHA) */}
          {activeTab === 'conta' && isOwner && (
            <div className="mt-6 max-w-lg">
              <div className="rounded-2xl border border-[#33270B] bg-[#0D0B07] p-6">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-5 w-5 text-[#FCBA25]" />
                  <h2 className="font-[family-name:var(--font-display)] text-lg text-[#F5F1EA]">
                    Alterar login e senha do Dono
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#A89F95]">
                  Atualize o e-mail de acesso e a senha da conta principal de gerência. Deixe o
                  campo de senha em branco se quiser manter a senha atual.
                </p>

                <form onSubmit={handleUpdateOwnerAccount} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs text-[#D1C0A6]">Nome de exibição *</label>
                    <input
                      required
                      value={ownerNameInput}
                      onChange={(e) => setOwnerNameInput(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3.5 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D1C0A6]">E-mail / Login *</label>
                    <input
                      type="email"
                      required
                      value={ownerEmailInput}
                      onChange={(e) => setOwnerEmailInput(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3.5 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[#D1C0A6]">Nova senha</label>
                      <input
                        type="password"
                        value={ownerPasswordInput}
                        onChange={(e) => setOwnerPasswordInput(e.target.value)}
                        placeholder="Deixe vazio para manter"
                        className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3.5 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D1C0A6]">Confirmar nova senha</label>
                      <input
                        type="password"
                        value={ownerPasswordConfirm}
                        onChange={(e) => setOwnerPasswordConfirm(e.target.value)}
                        placeholder="Repita a nova senha"
                        className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3.5 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                      />
                    </div>
                  </div>

                  {ownerSaveError && <p className="text-xs text-red-400">{ownerSaveError}</p>}
                  {ownerSaveMsg && <p className="text-xs text-emerald-400">{ownerSaveMsg}</p>}

                  <button type="submit" className="shiny-cta w-full py-2.5 text-xs font-semibold">
                    <span className="shiny-cta-label">Salvar alterações da conta →</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Modal: Abrir Ficha da OS */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fechar ficha"
              onClick={() => setSelectedOrder(null)}
              className="absolute right-4 top-4 rounded-full border border-[#2C220D] p-1.5 text-[#A89F95] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              <span className="rounded bg-[#FCBA25]/20 px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs font-bold text-[#FCBA25]">
                {selectedOrder.os}
              </span>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#A89F95]">
                {selectedOrder.plate} · {selectedOrder.size}
              </span>
            </div>

            <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl text-[#F5F1EA]">
              {selectedOrder.vehicle}
            </h2>
            <p className="text-xs text-[#D1C0A6]">
              Cliente: {selectedOrder.client} · {selectedOrder.phone}
            </p>
            {selectedOrder.attendantName && (
              <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#FCBA25]">
                Atendente responsável: {selectedOrder.attendantName}
              </p>
            )}

            <div className="mt-4 space-y-2 rounded-xl border border-[#241D0B] bg-black/50 p-4 text-xs">
              <p className="font-semibold text-[#F5F1EA]">Serviços:</p>
              <ul className="list-disc space-y-1 pl-4 text-[#D1C0A6]">
                {selectedOrder.services.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {selectedOrder.notes && (
                <p className="pt-2 text-[11px] text-[#A89F95]">Obs.: {selectedOrder.notes}</p>
              )}
            </div>

            <div className="mt-4">
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A89F95]">
                Mover etapa no pátio
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {STAGES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => moveOrderToStage(selectedOrder.os, st)}
                    className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                      selectedOrder.stage === st
                        ? 'border-[#FCBA25] bg-[#FCBA25] font-semibold text-black'
                        : 'border-[#2C220D] bg-black/60 text-[#D1C0A6] hover:border-[#FCBA25]/60'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#241D0B] pt-4">
              <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#FCBA25]">
                {formatBRL(selectedOrder.value)}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleMoveToWaiting(selectedOrder)}
                  className="rounded-full border border-[#3A2B0A] bg-[#141007] px-3.5 py-2 text-xs font-medium text-[#D1C0A6] hover:border-[#FCBA25] hover:text-[#FCBA25]"
                >
                  Colocar em espera
                </button>
                <button
                  type="button"
                  onClick={() => handleCancelPatioOrder(selectedOrder)}
                  className="rounded-full border border-[#2C220D] bg-black/60 px-3.5 py-2 text-xs font-medium text-[#A89F95] hover:border-red-500/50 hover:text-red-400"
                >
                  Cancelar serviço
                </button>
                {selectedOrder.stage === 'Pronto' && (
                  <>
                    <a
                      href={buildDirectWhatsAppUrl(
                        selectedOrder.phone,
                        `Olá ${selectedOrder.client}! Aqui é da G30 Estética Automotiva. Seu veículo ${selectedOrder.vehicle} (${selectedOrder.plate}) já está pronto para retirada!`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500 hover:text-black"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Avisar para o cliente
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromPatio(selectedOrder)}
                      className="rounded-full border border-[#FCBA25]/50 bg-[#231A07] px-3.5 py-2 text-xs font-semibold text-[#FCBA25] hover:bg-[#FCBA25] hover:text-black"
                    >
                      Retirar do pátio
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrder(null);
                    onNavigate('/acompanhar');
                  }}
                  className="rounded-full border border-[#3A2B0A] bg-[#141007] px-4 py-2 text-xs font-medium text-[#F5F1EA] hover:border-[#FCBA25]"
                >
                  Ver no Portal do Cliente
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="shiny-cta px-4 py-2 text-xs font-semibold"
                >
                  <span className="shiny-cta-label">Concluir</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirmação de Cancelamento */}
      {cancelConfirmTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar cancelamento do serviço"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setCancelConfirmTarget(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-red-500/40 bg-[#0D0B07] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-[family-name:var(--font-display)] text-lg text-[#F5F1EA]">
              Tem certeza que deseja cancelar este serviço?
            </h2>
            <p className="mt-2 text-xs text-[#D1C0A6]">
              <strong>{cancelConfirmTarget.order.os}</strong> ·{' '}
              {cancelConfirmTarget.order.vehicle} ({cancelConfirmTarget.order.plate}) —{' '}
              {cancelConfirmTarget.order.client}
            </p>
            <p className="mt-1.5 text-xs text-[#A89F95]">
              O veículo será removido de{' '}
              <strong>
                {cancelConfirmTarget.source === 'patio' ? 'Pátio' : 'Em espera'}
              </strong>{' '}
              e esta ação não pode ser desfeita.
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelConfirmTarget(null)}
                className="rounded-full border border-[#3A2B0A] bg-[#141007] px-4 py-2 text-xs font-medium text-[#F5F1EA] hover:border-[#FCBA25]"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={confirmCancelOrder}
                className="rounded-full border border-red-500/60 bg-red-600/85 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
              >
                Sim, cancelar serviço
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Nova OS */}
      {newOsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setNewOsOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#3A2B0A] bg-[#0D0B07] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setNewOsOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-[#2C220D] p-1.5 text-[#A89F95] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-[family-name:var(--font-display)] text-xl text-[#F5F1EA]">
              Nova Ordem de Serviço
            </h2>
            <form onSubmit={handleCreateOs} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#D1C0A6]">Cliente *</label>
                  <input
                    required
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="Ex.: João Pedro"
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1C0A6]">WhatsApp</label>
                  <input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="(62) 99999-0000"
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#D1C0A6]">Veículo *</label>
                  <input
                    required
                    value={newVehicle}
                    onChange={(e) => setNewVehicle(e.target.value)}
                    placeholder="Ex.: Hilux SRX"
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1C0A6]">Cor</label>
                  <input
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    placeholder="Ex.: Preto"
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1C0A6]">Placa</label>
                  <input
                    value={newPlate}
                    onChange={(e) => setNewPlate(e.target.value)}
                    placeholder="GYN-1A23"
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 pt-0.5 text-xs text-[#D1C0A6]">
                <input
                  type="checkbox"
                  checked={newReviewRequest}
                  onChange={(e) => setNewReviewRequest(e.target.checked)}
                  className="h-4 w-4 accent-[#FCBA25]"
                />
                <span>Pedido de Revisão (vai para aba Revisões ao finalizar)</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#D1C0A6]">Porte</label>
                  <select
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  >
                    {VEHICLE_SIZES.map((v) => (
                      <option key={v.id} value={v.label}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#D1C0A6]">Valor estimado (R$)</label>
                  <input
                    type="number"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                </div>
              </div>

              {/* Multi-select services */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs text-[#D1C0A6]">
                    Serviços selecionados *
                  </label>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#FCBA25]">
                    {newServices.length}{' '}
                    {newServices.length === 1 ? 'serviço' : 'serviços'}
                  </span>
                </div>
                <div className="mt-1.5 grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto rounded-xl border border-[#2C220D] bg-black/60 p-2 sm:grid-cols-2">
                  {SERVICES.map((s) => {
                    const checked = newServices.includes(s.name);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleNewService(s.name)}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] transition-colors ${
                          checked
                            ? 'border-[#FCBA25] bg-[#211907] text-[#F5F1EA]'
                            : 'border-[#241D0B] bg-[#0B0906] text-[#A89F95] hover:border-[#4A3B17]'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#FCBA25] bg-[#FCBA25] text-black'
                              : 'border-[#4A3B17]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span className="line-clamp-1">{s.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom service quick add */}
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={customServiceInput}
                    onChange={(e) => setCustomServiceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomService();
                      }
                    }}
                    placeholder="Outro serviço personalizado (opcional)..."
                    className="flex-1 rounded-xl border border-[#2C220D] bg-black/75 px-3 py-1.5 text-[11px] text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomService}
                    className="rounded-xl border border-[#3A2B0A] bg-[#141007] px-3 py-1.5 text-[11px] font-medium text-[#FCBA25] hover:border-[#FCBA25]"
                  >
                    + Adicionar
                  </button>
                </div>

                {newServices.some((ns) => !SERVICES.some((s) => s.name === ns)) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {newServices
                      .filter((ns) => !SERVICES.some((s) => s.name === ns))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleNewService(custom)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#FCBA25]/60 bg-[#211907] px-2.5 py-0.5 text-[10px] text-[#FCBA25]"
                        >
                          <span>{custom}</span>
                          <X className="h-3 w-3" />
                        </button>
                      ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#D1C0A6]">WhatsApp</label>
                <input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="(62) 99999-0000"
                  className="mt-1 w-full rounded-xl border border-[#2C220D] bg-black/75 px-3 py-2 text-xs text-[#F5F1EA] outline-none focus:border-[#FCBA25]"
                />
              </div>

              <button
                type="submit"
                disabled={newServices.length === 0}
                className="shiny-cta mt-2 w-full py-2.5 text-xs font-semibold disabled:opacity-50"
              >
                <span className="shiny-cta-label">Criar OS no Pátio →</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
