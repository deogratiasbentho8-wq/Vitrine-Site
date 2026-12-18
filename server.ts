import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_DEMO_DATA } from './src/config/siteConfig.ts';
import type {
  AdminStudioData,
  CategoryItem,
  ContactMessage,
  OrderRequest,
  OrderStatus,
  PortfolioProject,
  ProductItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf('--port');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const parsed = Number(process.argv[portFlagIndex + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Number(process.env.PORT) || 3000;
}

const PORT = resolvePort();
const IS_PROD =
  process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start';
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 heures

interface PersistedStore extends AdminStudioData {
  adminCredentialHash: string | null;
}

function createInitialStore(): PersistedStore {
  return {
    config: structuredClone(INITIAL_DEMO_DATA.config),
    categories: structuredClone(INITIAL_DEMO_DATA.categories),
    services: structuredClone(INITIAL_DEMO_DATA.services),
    products: structuredClone(INITIAL_DEMO_DATA.products),
    projects: structuredClone(INITIAL_DEMO_DATA.projects),
    testimonials: structuredClone(INITIAL_DEMO_DATA.testimonials),
    orders: [],
    messages: [],
    adminCredentialHash: null,
  };
}

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      ...createInitialStore(),
      ...parsed,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      adminCredentialHash: typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
  } catch {
    const fallback = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let store: PersistedStore = ensureStore();

function persistStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPasscode(passcode: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(keyHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyConstantTimeString(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return 'env';
  }
  if (store.adminCredentialHash) {
    return 'claimed';
  }
  return 'unclaimed';
}

function signSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + SESSION_TTL_MS,
      jti: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!payload || !signature) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Authentification administrateur requise.' });
    return;
  }
  next();
}

function sanitizeSafeUrl(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function cleanText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function publicView() {
  return {
    config: store.config,
    categories: store.categories,
    services: store.services,
    products: store.products,
    projects: store.projects,
    testimonials: store.testimonials,
  };
}

function adminView(): AdminStudioData {
  return {
    ...publicView(),
    orders: store.orders,
    messages: store.messages,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'premium-web-studio' });
  });

  app.get('/api/public-data', (_req, res) => {
    res.json(publicView());
  });

  app.get('/api/auth/status', (req, res) => {
    const token = extractBearerToken(req);
    res.json({
      authenticated: verifySessionToken(token),
      mode: getAuthMode(),
      backendMode: 'local-express',
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    if (getAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Un mot de passe administrateur est déjà configuré.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Le mot de passe administrateur doit contenir au moins 8 caractères.' });
      return;
    }
    store.adminCredentialHash = hashPasscode(passcode);
    persistStore();
    res.status(201).json({ token: signSessionToken() });
  });

  app.post('/api/auth/login', (req, res) => {
    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(400).json({ error: 'Veuillez d’abord initialiser le mot de passe administrateur.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Mot de passe requis.' });
      return;
    }
    const valid =
      mode === 'env'
        ? verifyConstantTimeString(passcode, process.env.ADMIN_PASSCODE!.trim())
        : Boolean(store.adminCredentialHash && verifyScryptPasscode(passcode, store.adminCredentialHash));

    if (!valid) {
      res.status(401).json({ error: 'Mot de passe administrateur incorrect.' });
      return;
    }
    res.json({ token: signSessionToken() });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/orders', (req, res) => {
    const customerName = cleanText(req.body?.customerName, 120);
    const customerPhone = cleanText(req.body?.customerPhone, 40);
    const customerEmail = cleanText(req.body?.customerEmail, 160);
    const deliveryAddress = cleanText(req.body?.deliveryAddress, 300);
    const notes = cleanText(req.body?.notes, 600);
    const source = req.body?.source === 'boutique' || req.body?.source === 'devis' ? req.body.source : 'whatsapp';
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!customerName || !customerPhone || rawItems.length === 0) {
      res.status(400).json({ error: 'Nom, téléphone et au moins un article sont requis.' });
      return;
    }

    const items = rawItems
      .map((item: Record<string, unknown>) => {
        const productId = cleanText(item.productId, 80);
        const catalogMatch = store.products.find((p) => p.id === productId);
        const quantity = Math.max(1, Math.min(99, Number(item.quantity) || 1));
        const unitPrice = catalogMatch
          ? catalogMatch.promoPrice ?? catalogMatch.price
          : Math.max(0, Number(item.unitPrice) || 0);
        return {
          productId,
          productName: catalogMatch ? catalogMatch.name : cleanText(item.productName, 140),
          quantity,
          unitPrice,
        };
      })
      .filter((i: { productName: string }) => i.productName.length > 0);

    if (items.length === 0) {
      res.status(400).json({ error: 'Articles de commande invalides.' });
      return;
    }

    const totalAmount = items.reduce(
      (sum: number, item: { quantity: number; unitPrice: number }) => sum + item.quantity * item.unitPrice,
      0
    );
    const now = new Date().toISOString();
    const orderNumber = `CMD-${new Date().getFullYear()}-${String(store.orders.length + 101).padStart(4, '0')}`;

    const newOrder: OrderRequest = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber,
      createdAt: now,
      status: 'nouvelle',
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      deliveryAddress: deliveryAddress || undefined,
      notes: notes || undefined,
      items,
      totalAmount,
      currency: cleanText(req.body?.currency, 8) || store.products[0]?.currency || '€',
      source,
    };

    store.orders.unshift(newOrder);
    persistStore();
    res.status(201).json({ orderNumber: newOrder.orderNumber, createdAt: newOrder.createdAt });
  });

  app.post('/api/contact', (req, res) => {
    const name = cleanText(req.body?.name, 120);
    const email = cleanText(req.body?.email, 160);
    const phone = cleanText(req.body?.phone, 40);
    const subject = cleanText(req.body?.subject, 160);
    const message = cleanText(req.body?.message, 2000);

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
      res.status(400).json({ error: 'Veuillez renseigner un nom, un e-mail valide, un objet et un message.' });
      return;
    }

    const entry: ContactMessage = {
      id: `msg-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
      name,
      email,
      phone,
      subject,
      message,
      status: 'nouveau',
    };
    store.messages.unshift(entry);
    persistStore();
    res.status(201).json({ id: entry.id, createdAt: entry.createdAt });
  });

  // Routes protégées d'administration
  app.get('/api/admin/data', requireAdmin, (_req, res) => {
    res.json(adminView());
  });

  app.put('/api/admin/config', requireAdmin, (req, res) => {
    const incoming = req.body as Partial<SiteConfig>;
    if (!incoming || typeof incoming.companyName !== 'string' || !incoming.companyName.trim()) {
      res.status(400).json({ error: 'Le nom de l’entreprise est requis.' });
      return;
    }
    const merged: SiteConfig = {
      ...store.config,
      ...incoming,
      companyName: cleanText(incoming.companyName, 120),
      sector: cleanText(incoming.sector ?? store.config.sector, 120),
      slogan: cleanText(incoming.slogan ?? store.config.slogan, 200),
      description: cleanText(incoming.description ?? store.config.description, 800),
      heroKicker: cleanText(incoming.heroKicker ?? store.config.heroKicker, 140),
      heroTitle: cleanText(incoming.heroTitle ?? store.config.heroTitle, 200),
      heroDescription: cleanText(incoming.heroDescription ?? store.config.heroDescription, 600),
      heroPrimaryCta: cleanText(incoming.heroPrimaryCta ?? store.config.heroPrimaryCta, 60),
      logoUrl: sanitizeSafeUrl(incoming.logoUrl, store.config.logoUrl),
      heroImageUrl: sanitizeSafeUrl(incoming.heroImageUrl, store.config.heroImageUrl),
      aboutImageUrl: sanitizeSafeUrl(incoming.aboutImageUrl, store.config.aboutImageUrl),
      aboutHistory: cleanText(incoming.aboutHistory ?? store.config.aboutHistory, 1000),
      aboutMission: cleanText(incoming.aboutMission ?? store.config.aboutMission, 800),
      aboutVision: cleanText(incoming.aboutVision ?? store.config.aboutVision, 800),
      theme: {
        ...store.config.theme,
        ...(incoming.theme || {}),
      },
      contact: {
        ...store.config.contact,
        ...(incoming.contact || {}),
        socialLinks: {
          ...store.config.contact.socialLinks,
          ...(incoming.contact?.socialLinks || {}),
          instagram: sanitizeSafeUrl(incoming.contact?.socialLinks?.instagram, ''),
          linkedin: sanitizeSafeUrl(incoming.contact?.socialLinks?.linkedin, ''),
          facebook: sanitizeSafeUrl(incoming.contact?.socialLinks?.facebook, ''),
          pinterest: sanitizeSafeUrl(incoming.contact?.socialLinks?.pinterest, ''),
          website: sanitizeSafeUrl(incoming.contact?.socialLinks?.website, ''),
        },
      },
      updatedAt: new Date().toISOString(),
    };
    store.config = merged;
    persistStore();
    res.json(merged);
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const b = req.body as Partial<ProductItem>;
    const name = cleanText(b.name, 160);
    if (!name || typeof b.price !== 'number' || b.price < 0) {
      res.status(400).json({ error: 'Nom et prix valide requis.' });
      return;
    }
    const category = store.categories.find((c) => c.id === b.categoryId) || store.categories.find((c) => c.type === 'product');
    const created: ProductItem = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(b.slug || name) || `produit-${Date.now()}`,
      sku: cleanText(b.sku, 40) || `SKU-${Date.now().toString().slice(-4)}`,
      name,
      categoryId: category?.id || 'cat-mobilier',
      categoryName: category?.name || cleanText(b.categoryName, 80) || 'Mobilier',
      price: Number(b.price),
      promoPrice: b.promoPrice !== null && b.promoPrice !== undefined && Number(b.promoPrice) > 0 ? Number(b.promoPrice) : null,
      currency: cleanText(b.currency, 8) || '€',
      stock: Math.max(0, Number(b.stock) || 0),
      shortDescription: cleanText(b.shortDescription, 280),
      description: cleanText(b.description, 2000),
      materials: cleanText(b.materials, 240),
      dimensions: cleanText(b.dimensions, 160),
      imageUrl: sanitizeSafeUrl(b.imageUrl, INITIAL_DEMO_DATA.products[0].imageUrl),
      featured: Boolean(b.featured),
      inStock: b.inStock !== false,
    };
    store.products.unshift(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    const existing = store.products[idx];
    const b = req.body as Partial<ProductItem>;
    const category = store.categories.find((c) => c.id === (b.categoryId ?? existing.categoryId));
    const updated: ProductItem = {
      ...existing,
      ...b,
      id: existing.id,
      name: cleanText(b.name ?? existing.name, 160),
      slug: slugify(b.slug || b.name || existing.name) || existing.slug,
      sku: cleanText(b.sku ?? existing.sku, 40),
      categoryId: category?.id || existing.categoryId,
      categoryName: category?.name || existing.categoryName,
      price: typeof b.price === 'number' && b.price >= 0 ? b.price : existing.price,
      promoPrice:
        b.promoPrice === null
          ? null
          : typeof b.promoPrice === 'number' && b.promoPrice > 0
            ? b.promoPrice
            : existing.promoPrice,
      stock: typeof b.stock === 'number' && b.stock >= 0 ? b.stock : existing.stock,
      shortDescription: cleanText(b.shortDescription ?? existing.shortDescription, 280),
      description: cleanText(b.description ?? existing.description, 2000),
      materials: cleanText(b.materials ?? existing.materials, 240),
      dimensions: cleanText(b.dimensions ?? existing.dimensions, 160),
      imageUrl: sanitizeSafeUrl(b.imageUrl, existing.imageUrl),
    };
    store.products[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== req.params.id);
    if (store.products.length === before) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    persistStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const b = req.body as Partial<PortfolioProject>;
    const title = cleanText(b.title, 180);
    if (!title) {
      res.status(400).json({ error: 'Le titre du projet est requis.' });
      return;
    }
    const category = store.categories.find((c) => c.id === b.categoryId) || store.categories.find((c) => c.type === 'portfolio');
    const created: PortfolioProject = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(b.slug || title) || `projet-${Date.now()}`,
      title,
      categoryId: category?.id || 'cat-residentiel',
      categoryName: category?.name || cleanText(b.categoryName, 80) || 'Résidentiel',
      clientName: cleanText(b.clientName, 120) || 'Client confidentiel',
      location: cleanText(b.location, 120) || 'Paris',
      completionDate: cleanText(b.completionDate, 60) || '2026',
      summary: cleanText(b.summary, 400),
      challenge: cleanText(b.challenge, 800),
      solution: cleanText(b.solution, 800),
      results: Array.isArray(b.results) ? b.results.map((r) => cleanText(r, 160)).filter(Boolean) : [],
      imageUrl: sanitizeSafeUrl(b.imageUrl, INITIAL_DEMO_DATA.projects[0].imageUrl),
      featured: Boolean(b.featured),
    };
    store.projects.unshift(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const idx = store.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Projet introuvable.' });
      return;
    }
    const existing = store.projects[idx];
    const b = req.body as Partial<PortfolioProject>;
    const category = store.categories.find((c) => c.id === (b.categoryId ?? existing.categoryId));
    const updated: PortfolioProject = {
      ...existing,
      ...b,
      id: existing.id,
      title: cleanText(b.title ?? existing.title, 180),
      slug: slugify(b.slug || b.title || existing.title) || existing.slug,
      categoryId: category?.id || existing.categoryId,
      categoryName: category?.name || existing.categoryName,
      clientName: cleanText(b.clientName ?? existing.clientName, 120),
      location: cleanText(b.location ?? existing.location, 120),
      completionDate: cleanText(b.completionDate ?? existing.completionDate, 60),
      summary: cleanText(b.summary ?? existing.summary, 400),
      challenge: cleanText(b.challenge ?? existing.challenge, 800),
      solution: cleanText(b.solution ?? existing.solution, 800),
      results: Array.isArray(b.results)
        ? b.results.map((r) => cleanText(r, 160)).filter(Boolean)
        : existing.results,
      imageUrl: sanitizeSafeUrl(b.imageUrl, existing.imageUrl),
    };
    store.projects[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const before = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== req.params.id);
    if (store.projects.length === before) {
      res.status(404).json({ error: 'Projet introuvable.' });
      return;
    }
    persistStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const b = req.body as Partial<ServiceItem>;
    const title = cleanText(b.title, 160);
    if (!title) {
      res.status(400).json({ error: 'Le titre du service est requis.' });
      return;
    }
    const created: ServiceItem = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      number: cleanText(b.number, 6) || String(store.services.length + 1).padStart(2, '0'),
      title,
      category: cleanText(b.category, 80) || 'Prestation',
      summary: cleanText(b.summary, 320),
      description: cleanText(b.description, 1500),
      deliverables: Array.isArray(b.deliverables) ? b.deliverables.map((d) => cleanText(d, 160)).filter(Boolean) : [],
      priceLabel: cleanText(b.priceLabel, 80),
      duration: cleanText(b.duration, 80),
      imageUrl: sanitizeSafeUrl(b.imageUrl, INITIAL_DEMO_DATA.services[0].imageUrl || ''),
      featured: b.featured !== false,
    };
    store.services.push(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const idx = store.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service introuvable.' });
      return;
    }
    const existing = store.services[idx];
    const b = req.body as Partial<ServiceItem>;
    const updated: ServiceItem = {
      ...existing,
      ...b,
      id: existing.id,
      number: cleanText(b.number ?? existing.number, 6),
      title: cleanText(b.title ?? existing.title, 160),
      category: cleanText(b.category ?? existing.category, 80),
      summary: cleanText(b.summary ?? existing.summary, 320),
      description: cleanText(b.description ?? existing.description, 1500),
      deliverables: Array.isArray(b.deliverables)
        ? b.deliverables.map((d) => cleanText(d, 160)).filter(Boolean)
        : existing.deliverables,
      priceLabel: cleanText(b.priceLabel ?? existing.priceLabel, 80),
      duration: cleanText(b.duration ?? existing.duration, 80),
      imageUrl: sanitizeSafeUrl(b.imageUrl, existing.imageUrl || ''),
    };
    store.services[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const before = store.services.length;
    store.services = store.services.filter((s) => s.id !== req.params.id);
    if (store.services.length === before) {
      res.status(404).json({ error: 'Service introuvable.' });
      return;
    }
    persistStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = cleanText(req.body?.name, 80);
    const type = req.body?.type === 'portfolio' ? 'portfolio' : 'product';
    if (!name) {
      res.status(400).json({ error: 'Nom de catégorie requis.' });
      return;
    }
    const created: CategoryItem = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug: slugify(name) || `cat-${Date.now()}`,
      type,
      description: cleanText(req.body?.description, 200),
    };
    store.categories.push(created);
    persistStore();
    res.status(201).json(created);
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    store.categories = store.categories.filter((c) => c.id !== req.params.id);
    persistStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
    const b = req.body as Partial<TestimonialItem>;
    const authorName = cleanText(b.authorName, 120);
    const quote = cleanText(b.quote, 800);
    if (!authorName || !quote) {
      res.status(400).json({ error: 'Auteur et citation requis.' });
      return;
    }
    const created: TestimonialItem = {
      id: `test-${crypto.randomUUID().slice(0, 8)}`,
      authorName,
      authorRole: cleanText(b.authorRole, 120),
      company: cleanText(b.company, 120),
      quote,
      outcome: cleanText(b.outcome, 200),
      isDemoNotice: b.isDemoNotice !== false,
    };
    store.testimonials.unshift(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const idx = store.testimonials.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Témoignage introuvable.' });
      return;
    }
    const existing = store.testimonials[idx];
    const b = req.body as Partial<TestimonialItem>;
    const updated: TestimonialItem = {
      ...existing,
      ...b,
      id: existing.id,
      authorName: cleanText(b.authorName ?? existing.authorName, 120),
      authorRole: cleanText(b.authorRole ?? existing.authorRole, 120),
      company: cleanText(b.company ?? existing.company, 120),
      quote: cleanText(b.quote ?? existing.quote, 800),
      outcome: cleanText(b.outcome ?? existing.outcome, 200),
    };
    store.testimonials[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    store.testimonials = store.testimonials.filter((t) => t.id !== req.params.id);
    persistStore();
    res.json({ ok: true });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Commande introuvable.' });
      return;
    }
    const allowed: OrderStatus[] = ['nouvelle', 'en_cours', 'confirmee', 'annulee'];
    if (allowed.includes(req.body?.status)) {
      order.status = req.body.status;
      persistStore();
    }
    res.json(order);
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const msg = store.messages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    if (req.body?.status === 'nouveau' || req.body?.status === 'traite') {
      msg.status = req.body.status;
      persistStore();
    }
    res.json(msg);
  });

  app.post('/api/admin/reset-demo', requireAdmin, (_req, res) => {
    const savedHash = store.adminCredentialHash;
    store = {
      ...createInitialStore(),
      adminCredentialHash: savedHash,
    };
    persistStore();
    res.json(adminView());
  });

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    let viteMiddleware: express.RequestHandler | null = null;
    const viteReady = (async () => {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        },
        appType: 'spa',
      });
      viteMiddleware = vite.middlewares;
    })();

    app.use(async (req, res, next) => {
      try {
        await viteReady;
        if (viteMiddleware) {
          viteMiddleware(req, res, next);
        } else {
          next();
        }
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Premium Web Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
