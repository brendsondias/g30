import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const ENV_PATH = path.join(__dirname, '.env');
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3001);

function loadEnvFile() {
  try {
    if (!fs.existsSync(ENV_PATH)) return;
    const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // ignore
  }
}
loadEnvFile();

const DEFAULT_DB = {
  ownerAccount: {
    id: 'owner-1',
    name: process.env.OWNER_NAME || 'Gerente / Dono Junin 85',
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
  siteContent: null,
};

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return { ...structuredClone(DEFAULT_DB), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 15_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function normalizePlate(val) {
  return String(val || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const safePath = pathname === '/' ? '/index.html' : pathname;
  let filePath = path.join(DIST_DIR, safePath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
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

// Ensure db.json exists on startup
readDb();

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/login' && req.method === 'POST') {
      const payload = await readBody(req);
      const em = String(payload.email || '').trim().toLowerCase();
      const pw = String(payload.password || '');
      const db = readDb();

      if (
        db.ownerAccount &&
        em === String(db.ownerAccount.email || '').toLowerCase() &&
        pw === String(db.ownerAccount.password || '')
      ) {
        return sendJson(res, 200, {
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
          return sendJson(res, 403, { error: 'Esta conta de atendente está desativada pelo gerente.' });
        }
        return sendJson(res, 200, {
          user: {
            id: att.id,
            name: att.name,
            email: att.email,
            role: 'attendant',
          },
        });
      }

      return sendJson(res, 401, { error: 'E-mail ou senha inválidos.' });
    }

    if (pathname === '/api/state' && req.method === 'GET') {
      const db = readDb();
      return sendJson(res, 200, sanitizeState(db));
    }

    if (pathname === '/api/site-content' && req.method === 'GET') {
      const db = readDb();
      return sendJson(res, 200, { siteContent: db.siteContent || null });
    }

    if (pathname === '/api/site-content' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      db.siteContent = payload.siteContent ?? null;
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/prices' && req.method === 'GET') {
      const db = readDb();
      return sendJson(res, 200, { prices: db.prices });
    }

    if (pathname === '/api/track' && req.method === 'GET') {
      const queryParam = normalizePlate(url.searchParams.get('plate'));
      if (!queryParam) {
        return sendJson(res, 400, { error: 'Placa ou código não informado' });
      }
      const db = readDb();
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
      return sendJson(res, 200, { order });
    }

    if (pathname === '/api/orders' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (Array.isArray(payload.orders)) {
        db.orders = payload.orders;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/pre-bookings' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (Array.isArray(payload.preBookings)) {
        db.preBookings = payload.preBookings;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/quotes' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (Array.isArray(payload.quotes)) {
        db.quotes = payload.quotes;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/leads' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (Array.isArray(payload.leads)) {
        db.leads = payload.leads;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/reviews' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (Array.isArray(payload.reviews)) {
        db.reviews = payload.reviews;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/waiting' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (Array.isArray(payload.waitingOrders)) {
        db.waitingOrders = payload.waitingOrders;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/quotes' && req.method === 'POST') {
      const payload = await readBody(req);
      const db = readDb();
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
      writeDb(db);
      return sendJson(res, 201, { quote: created });
    }

    if (pathname === '/api/prices' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      if (payload.prices && typeof payload.prices === 'object') {
        db.prices = payload.prices;
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/attendants' && req.method === 'POST') {
      const payload = await readBody(req);
      const name = String(payload.name || '').trim();
      const em = String(payload.email || '').trim().toLowerCase();
      const pw = String(payload.password || '').trim();
      if (!name || !em || !pw) {
        return sendJson(res, 400, { error: 'Preencha nome, e-mail de login e senha.' });
      }
      const db = readDb();
      if (
        em === String(db.ownerAccount?.email || '').toLowerCase() ||
        (db.attendants || []).some((a) => String(a.email || '').toLowerCase() === em)
      ) {
        return sendJson(res, 409, { error: 'Já existe uma conta com este e-mail.' });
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
      writeDb(db);
      return sendJson(res, 201, { attendants: sanitizeState(db).attendants });
    }

    if (pathname === '/api/attendants/toggle' && req.method === 'POST') {
      const payload = await readBody(req);
      const db = readDb();
      db.attendants = (db.attendants || []).map((a) =>
        a.id === payload.id ? { ...a, active: !a.active } : a
      );
      writeDb(db);
      return sendJson(res, 200, { attendants: sanitizeState(db).attendants });
    }

    if (pathname === '/api/attendants/delete' && req.method === 'POST') {
      const payload = await readBody(req);
      const db = readDb();
      db.attendants = (db.attendants || []).filter((a) => a.id !== payload.id);
      writeDb(db);
      return sendJson(res, 200, { attendants: sanitizeState(db).attendants });
    }

    if (pathname === '/api/owner' && req.method === 'PUT') {
      const payload = await readBody(req);
      const db = readDb();
      const nextName = String(payload.name || '').trim();
      const nextEmail = String(payload.email || '').trim().toLowerCase();
      const nextPassword = String(payload.password || '').trim();
      if (!nextName || !nextEmail) {
        return sendJson(res, 400, { error: 'Preencha nome e e-mail.' });
      }
      if ((db.attendants || []).some((a) => String(a.email || '').toLowerCase() === nextEmail)) {
        return sendJson(res, 409, { error: 'Este e-mail já está em uso por um atendente.' });
      }
      db.ownerAccount = {
        ...db.ownerAccount,
        name: nextName,
        email: nextEmail,
        password: nextPassword || db.ownerAccount.password,
        role: 'owner',
      };
      writeDb(db);
      return sendJson(res, 200, { ownerProfile: sanitizeState(db).ownerProfile });
    }

    if (pathname === '/api/reset' && req.method === 'POST') {
      const fresh = structuredClone(DEFAULT_DB);
      writeDb(fresh);
      return sendJson(res, 200, sanitizeState(fresh));
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'Endpoint não encontrado' });
    }

    return serveStatic(req, res, pathname);
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || 'Erro interno' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[junin85-api] Rodando em http://localhost:${PORT} (db: ${DB_PATH})`);
});
