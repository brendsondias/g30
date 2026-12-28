import fs from 'node:fs';
import { createClient } from 'redis';

const TMP_DB_PATH = '/tmp/g30-db.json';
const REDIS_KEY = 'g30_estetica_db_v1';

let redisClient = null;
async function getTcpRedisClient() {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (!redisClient) {
    redisClient = createClient({ url });
    redisClient.on('error', () => {
      // ignore transient errors; handled in readDb/writeDb
    });
  }
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
  return redisClient;
}

const DEFAULT_DB = {
  ownerAccount: {
    id: 'owner-1',
    name: process.env.OWNER_NAME || 'Gerente / Dono G30',
    email: process.env.OWNER_EMAIL || 'dono@junin85.com.br',
    password: process.env.OWNER_PASSWORD || 'junin85',
    role: 'owner',
  },
  attendants: [
    {
      id: 'atd-1',
      name: 'Éder Silva',
      email: 'eder@junin85.com.br',
      password: '123456',
      active: true,
      createdAt: '01/12/2026',
    },
    {
      id: 'atd-2',
      name: 'Marcos Paulo',
      email: 'marcos@junin85.com.br',
      password: '123456',
      active: true,
      createdAt: '05/12/2026',
    },
  ],
  prices: {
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
  },
  orders: [
    {
      os: 'J85-103',
      plate: 'GOI-9C14',
      vehicle: 'Jeep Renegade Branco',
      client: 'Camila Torres',
      phone: '(62) 99912-3411',
      size: 'SUV',
      stage: 'Vistoria',
      services: [
        'Bancos de Tecido e Impermeabilização',
        'Oxi-sanitização de Cabine e Ar',
        'Central Multimídia e CarPlay',
      ],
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
      services: [
        'Película PPF (Paint Protection Film)',
        'Películas Especiais (Window Blue®)',
      ],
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
      services: [
        'Película PPF (Paint Protection Film)',
        'Combo Vitrificação Automotiva',
        'Limpeza e Hidratação de Couro',
      ],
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
      services: [
        'Combo Vitrificação Automotiva',
        'Som Automotivo e Projetos',
        'Películas Especiais (Window Blue®)',
      ],
      value: 4600,
      photosCount: 5,
      intakeDate: '13/12/2026 às 08:30',
      estimatedDelivery: '16/12/2026 às 17:00',
      notes: 'Aprovado 100% no controle de qualidade. Certificado emitido.',
      attendantId: 'atd-2',
      attendantName: 'Marcos Paulo',
      createdDate: '2026-11-22',
    },
  ],
  preBookings: [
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
  ],
  quotes: [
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
  ],
  leads: [],
  reviews: [],
  waitingOrders: [],
  siteContent: null,
};

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function readDb() {
  try {
    const client = await getTcpRedisClient();
    if (client) {
      const raw = await client.get(REDIS_KEY);
      if (raw) {
        return { ...structuredClone(DEFAULT_DB), ...JSON.parse(raw) };
      }
    }
  } catch {
    // fallback to REST Redis or /tmp
  }
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.result) {
          return { ...structuredClone(DEFAULT_DB), ...JSON.parse(data.result) };
        }
      }
    } catch {
      // fallback to /tmp
    }
  }
  try {
    if (fs.existsSync(TMP_DB_PATH)) {
      const raw = fs.readFileSync(TMP_DB_PATH, 'utf8');
      return { ...structuredClone(DEFAULT_DB), ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return structuredClone(DEFAULT_DB);
}

async function writeDb(db) {
  const json = JSON.stringify(db);
  try {
    const client = await getTcpRedisClient();
    if (client) {
      await client.set(REDIS_KEY, json);
    }
  } catch {
    // ignore
  }
  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/set/${REDIS_KEY}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json',
        },
        body: json,
      });
    } catch {
      // ignore
    }
  }
  try {
    fs.writeFileSync(TMP_DB_PATH, json, 'utf8');
  } catch {
    // ignore
  }
}

function sanitizeState(db) {
  return {
    orders: db.orders || [],
    preBookings: db.preBookings || [],
    quotes: db.quotes || [],
    leads: db.leads || [],
    reviews: db.reviews || [],
    waitingOrders: db.waitingOrders || [],
    prices: db.prices || {},
    attendants: (db.attendants || []).map(({ password: _pw, ...rest }) => rest),
    ownerProfile: db.ownerAccount
      ? {
          id: db.ownerAccount.id,
          name: db.ownerAccount.name,
          email: db.ownerAccount.email,
          role: 'owner',
        }
      : null,
  };
}

function normalizePlate(val) {
  return String(val || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const payload = req.body && typeof req.body === 'object' ? req.body : {};

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return res.status(200).json({ ok: true, storage: getRedisConfig() ? 'redis' : 'tmp' });
    }

    if (pathname === '/api/login' && req.method === 'POST') {
      const em = String(payload.email || '').trim().toLowerCase();
      const pw = String(payload.password || '');
      const db = await readDb();

      if (
        db.ownerAccount &&
        em === String(db.ownerAccount.email || '').toLowerCase() &&
        pw === String(db.ownerAccount.password || '')
      ) {
        return res.status(200).json({
          user: {
            id: db.ownerAccount.id,
            name: db.ownerAccount.name,
            email: db.ownerAccount.email,
            role: 'owner',
          },
        });
      }

      const att = (db.attendants || []).find(
        (a) => String(a.email || '').toLowerCase() === em && String(a.password || '') === pw
      );
      if (att) {
        if (!att.active) {
          return res.status(403).json({ error: 'Esta conta de atendente está desativada pelo gerente.' });
        }
        return res.status(200).json({
          user: { id: att.id, name: att.name, email: att.email, role: 'attendant' },
        });
      }

      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    if (pathname === '/api/state' && req.method === 'GET') {
      const db = await readDb();
      return res.status(200).json(sanitizeState(db));
    }

    if (pathname === '/api/site-content' && req.method === 'GET') {
      const db = await readDb();
      return res.status(200).json({ siteContent: db.siteContent || null });
    }

    if (pathname === '/api/site-content' && req.method === 'PUT') {
      const db = await readDb();
      db.siteContent = payload.siteContent ?? null;
      await writeDb(db);
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/prices' && req.method === 'GET') {
      const db = await readDb();
      return res.status(200).json({ prices: db.prices });
    }

    if (pathname === '/api/track' && req.method === 'GET') {
      const queryParam = normalizePlate(url.searchParams.get('plate'));
      if (!queryParam) return res.status(400).json({ error: 'Placa ou código não informado' });
      const db = await readDb();
      let order =
        db.orders.find(
          (o) => normalizePlate(o.plate) === queryParam || normalizePlate(o.os) === queryParam
        ) || null;
      if (!order) {
        const pre = (db.preBookings || []).find(
          (p) => normalizePlate(p.plate) === queryParam || normalizePlate(p.id) === queryParam
        );
        if (pre) {
          order = {
            os: pre.id,
            plate: pre.plate,
            vehicle: pre.vehicle,
            client: pre.client,
            phone: pre.phone,
            size: pre.size,
            stage: 'Agendado',
            services: pre.services,
            value: pre.estimatedValue,
            intakeDate: `${pre.preferredDate} às ${pre.preferredTime}`,
            estimatedDelivery: 'Confirmar na entrada',
          };
        }
      }
      if (!order) {
        const quote = (db.quotes || []).find(
          (q) => normalizePlate(q.plate) === queryParam || normalizePlate(q.id) === queryParam
        );
        if (quote) {
          order = {
            os: quote.id,
            plate: quote.plate,
            vehicle: quote.vehicle,
            client: quote.client,
            phone: quote.phone,
            size: quote.size,
            stage: 'Agendado',
            services: quote.services,
            value: quote.estimatedValue,
            intakeDate: `${quote.preferredDate} às ${quote.preferredTime}`,
            estimatedDelivery: 'Aguardando aprovação do orçamento',
          };
        }
      }
      return res.status(200).json({ order });
    }

    if (pathname === '/api/orders' && req.method === 'PUT') {
      const db = await readDb();
      if (Array.isArray(payload.orders)) {
        db.orders = payload.orders;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/pre-bookings' && req.method === 'PUT') {
      const db = await readDb();
      if (Array.isArray(payload.preBookings)) {
        db.preBookings = payload.preBookings;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/quotes' && req.method === 'PUT') {
      const db = await readDb();
      if (Array.isArray(payload.quotes)) {
        db.quotes = payload.quotes;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/leads' && req.method === 'PUT') {
      const db = await readDb();
      if (Array.isArray(payload.leads)) {
        db.leads = payload.leads;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/reviews' && req.method === 'PUT') {
      const db = await readDb();
      if (Array.isArray(payload.reviews)) {
        db.reviews = payload.reviews;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/waiting' && req.method === 'PUT') {
      const db = await readDb();
      if (Array.isArray(payload.waitingOrders)) {
        db.waitingOrders = payload.waitingOrders;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/quotes' && req.method === 'POST') {
      const db = await readDb();
      const maxNum = db.quotes.reduce((max, q) => {
        const m = Number(String(q.id || '').split('-')[1]);
        return Number.isFinite(m) && m > max ? m : max;
      }, 1);
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const created = {
        ...payload,
        id: `ORC-${String(maxNum + 1).padStart(2, '0')}`,
        createdAt: `Hoje · ${timeStr}`,
      };
      db.quotes = [created, ...db.quotes];
      const leads = Array.isArray(db.leads) ? db.leads : [];
      const normPlate = String(created.plate || '').trim().toUpperCase();
      const normPhone = String(created.phone || '').replace(/\D/g, '');
      const existingLeadIdx = leads.findIndex(
        (l) =>
          String(l.plate || '').trim().toUpperCase() === normPlate &&
          String(l.phone || '').replace(/\D/g, '') === normPhone
      );
      const leadEntry = {
        id: existingLeadIdx >= 0 ? leads[existingLeadIdx].id : `LEAD-${Date.now()}`,
        client: created.client,
        phone: created.phone,
        vehicle: created.vehicle,
        color: created.color || 'Não informada',
        plate: normPlate,
        services: created.services || [],
        status: existingLeadIdx >= 0 ? leads[existingLeadIdx].status : 'Orçamento',
        createdAt: existingLeadIdx >= 0 ? leads[existingLeadIdx].createdAt : new Date().toISOString().slice(0, 10),
      };
      if (existingLeadIdx >= 0) {
        leads[existingLeadIdx] = leadEntry;
      } else {
        leads.unshift(leadEntry);
      }
      db.leads = leads;
      await writeDb(db);
      return res.status(201).json({ quote: created });
    }

    if (pathname === '/api/prices' && req.method === 'PUT') {
      const db = await readDb();
      if (payload.prices && typeof payload.prices === 'object') {
        db.prices = payload.prices;
        await writeDb(db);
      }
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/attendants' && req.method === 'POST') {
      const name = String(payload.name || '').trim();
      const em = String(payload.email || '').trim().toLowerCase();
      const pw = String(payload.password || '').trim();
      if (!name || !em || !pw) {
        return res.status(400).json({ error: 'Preencha nome, e-mail de login e senha.' });
      }
      const db = await readDb();
      if (
        em === String(db.ownerAccount?.email || '').toLowerCase() ||
        (db.attendants || []).some((a) => String(a.email || '').toLowerCase() === em)
      ) {
        return res.status(409).json({ error: 'Já existe uma conta com este e-mail.' });
      }
      const maxId = (db.attendants || []).reduce((max, a) => {
        const m = Number(String(a.id || '').split('-')[1]);
        return Number.isFinite(m) && m > max ? m : max;
      }, 2);
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(
        now.getMonth() + 1
      ).padStart(2, '0')}/${now.getFullYear()}`;
      const created = {
        id: `atd-${maxId + 1}`,
        name,
        email: em,
        password: pw,
        active: true,
        createdAt: dateStr,
      };
      db.attendants = [created, ...(db.attendants || [])];
      await writeDb(db);
      return res.status(201).json({ attendants: sanitizeState(db).attendants });
    }

    if (pathname === '/api/attendants/toggle' && req.method === 'POST') {
      const db = await readDb();
      db.attendants = (db.attendants || []).map((a) =>
        a.id === payload.id ? { ...a, active: !a.active } : a
      );
      await writeDb(db);
      return res.status(200).json({ attendants: sanitizeState(db).attendants });
    }

    if (pathname === '/api/attendants/delete' && req.method === 'POST') {
      const db = await readDb();
      db.attendants = (db.attendants || []).filter((a) => a.id !== payload.id);
      await writeDb(db);
      return res.status(200).json({ attendants: sanitizeState(db).attendants });
    }

    if (pathname === '/api/owner' && req.method === 'PUT') {
      const db = await readDb();
      const nextName = String(payload.name || '').trim();
      const nextEmail = String(payload.email || '').trim().toLowerCase();
      const nextPassword = String(payload.password || '').trim();
      if (!nextName || !nextEmail) return res.status(400).json({ error: 'Preencha nome e e-mail.' });
      if ((db.attendants || []).some((a) => String(a.email || '').toLowerCase() === nextEmail)) {
        return res.status(409).json({ error: 'Este e-mail já está em uso por um atendente.' });
      }
      db.ownerAccount = {
        ...db.ownerAccount,
        name: nextName,
        email: nextEmail,
        password: nextPassword || db.ownerAccount.password,
        role: 'owner',
      };
      await writeDb(db);
      return res.status(200).json({ ownerProfile: sanitizeState(db).ownerProfile });
    }

    if (pathname === '/api/reset' && req.method === 'POST') {
      const fresh = structuredClone(DEFAULT_DB);
      await writeDb(fresh);
      return res.status(200).json(sanitizeState(fresh));
    }

    return res.status(404).json({ error: 'Endpoint não encontrado' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Erro interno' });
  }
}
