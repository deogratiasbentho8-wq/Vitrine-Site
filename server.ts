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
  AppointmentRequest,
  CategoryItem,
  CollectionSlug,
  ContactMessage,
  CustomCreationRequest,
  GalleryFilter,
  OrderRequest,
  OrderStatus,
  PortfolioProject,
  ProductAvailability,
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

const APP_ROOT = path.basename(__dirname) === 'dist' ? path.resolve(__dirname, '..') : __dirname;
const PORT = resolvePort();
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  process.env.npm_lifecycle_event === 'start' ||
  path.basename(__dirname) === 'dist';
const DATA_DIR = path.resolve(APP_ROOT, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');

const HAS_SESSION_SECRET = Boolean(process.env.SESSION_SECRET?.trim());
if (IS_PROD && !HAS_SESSION_SECRET) {
  console.warn(
    '[AVERTISSEMENT] SESSION_SECRET n’est pas défini en production : les sessions administrateur seront perdues à chaque redémarrage du serveur.'
  );
}
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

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
    customOrders: [],
    appointments: [],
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
    // Upgrade legacy template store automatically while preserving admin credential hash
    if (parsed.config?.id !== 'bob-couture') {
      const upgraded = createInitialStore();
      upgraded.adminCredentialHash =
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null;
      fs.writeFileSync(STORE_PATH, JSON.stringify(upgraded, null, 2), 'utf8');
      return upgraded;
    }
    const mergedStore: PersistedStore = {
      ...createInitialStore(),
      ...parsed,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      customOrders: Array.isArray(parsed.customOrders) ? parsed.customOrders : [],
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
    // Refresh untouched legacy default visuals/logo/slogan safely without erasing custom admin edits
    let needsPersist = false;
    if (mergedStore.config.heroImageUrl === '/src/assets/images/bob_hero_editorial_1797612693241.jpg') {
      mergedStore.config = {
        ...mergedStore.config,
        heroImageUrl: INITIAL_DEMO_DATA.config.heroImageUrl,
        aboutImageUrl:
          mergedStore.config.aboutImageUrl === '/src/assets/images/bob_atelier_textiles_1797612695107.jpg'
            ? INITIAL_DEMO_DATA.config.aboutImageUrl
            : mergedStore.config.aboutImageUrl,
        collectionsOverview: INITIAL_DEMO_DATA.config.collectionsOverview,
      };
      mergedStore.products = INITIAL_DEMO_DATA.products;
      mergedStore.projects = INITIAL_DEMO_DATA.projects;
      mergedStore.services = INITIAL_DEMO_DATA.services;
      needsPersist = true;
    }
    if (mergedStore.config.logoUrl === '/logo.svg') {
      mergedStore.config.logoUrl = INITIAL_DEMO_DATA.config.logoUrl;
      needsPersist = true;
    }
    if (mergedStore.config.slogan === 'L’élégance africaine, façonnée avec passion.') {
      mergedStore.config.slogan = INITIAL_DEMO_DATA.config.slogan;
      needsPersist = true;
    }
    if (needsPersist) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(mergedStore, null, 2), 'utf8');
    }
    return mergedStore;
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
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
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

function cleanHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function createRateLimiter(maxHits: number, windowMs: number, errorMessage: string) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxHits) {
      res.status(429).json({ error: errorMessage });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

const authLimiter = createRateLimiter(
  12,
  15 * 60 * 1000,
  'Trop de tentatives. Veuillez patienter avant de réessayer.'
);
const publicSubmitLimiter = createRateLimiter(
  30,
  15 * 60 * 1000,
  'Trop d’envois rapprochés. Veuillez réessayer dans quelques minutes.'
);

function cleanText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanStringArray(value: unknown, maxItemLen = 60): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => cleanText(v, maxItemLen)).filter(Boolean);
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
    products: store.products.filter((p) => p.published !== false),
    projects: store.projects.filter((p) => p.published !== false),
    testimonials: store.testimonials.filter((t) => t.published !== false),
  };
}

function adminView(): AdminStudioData {
  return {
    config: store.config,
    categories: store.categories,
    services: store.services,
    products: store.products,
    projects: store.projects,
    testimonials: store.testimonials,
    orders: store.orders,
    customOrders: store.customOrders,
    appointments: store.appointments,
    messages: store.messages,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'bob-couture' });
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

  app.post('/api/auth/setup', authLimiter, (req, res) => {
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

  app.post('/api/auth/login', authLimiter, (req, res) => {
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

  app.post('/api/orders', publicSubmitLimiter, (req, res) => {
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
          ? catalogMatch.promoPrice ?? catalogMatch.price ?? 0
          : Math.max(0, Number(item.unitPrice) || 0);
        return {
          productId,
          productName: catalogMatch ? catalogMatch.name : cleanText(item.productName, 140),
          quantity,
          unitPrice,
          selectedSize: cleanText(item.selectedSize, 40) || undefined,
          selectedColor: cleanText(item.selectedColor, 60) || undefined,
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
    const orderNumber = `BC-CMD-${String(store.orders.length + 101).padStart(4, '0')}`;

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
      currency: cleanText(req.body?.currency, 10) || store.products[0]?.currency || 'FCFA',
      source,
    };

    store.orders.unshift(newOrder);
    persistStore();
    res.status(201).json({ orderNumber: newOrder.orderNumber, createdAt: newOrder.createdAt });
  });

  app.post('/api/custom-orders', publicSubmitLimiter, (req, res) => {
    const customerName = cleanText(req.body?.customerName, 120);
    const customerPhone = cleanText(req.body?.customerPhone, 40);
    const garmentCategory = cleanText(req.body?.garmentCategory, 80);
    const eventType = cleanText(req.body?.eventType, 80);
    const measurements = cleanText(req.body?.measurements, 400);
    const description = cleanText(req.body?.description, 2000);
    const desiredDate = cleanText(req.body?.desiredDate, 60);
    const referenceImageUrl = sanitizeSafeUrl(req.body?.referenceImageUrl, '');

    if (!customerName || !customerPhone || !garmentCategory || !eventType || !description) {
      res.status(400).json({
        error: 'Veuillez renseigner votre nom, téléphone, catégorie, type d’événement et description.',
      });
      return;
    }

    const now = new Date().toISOString();
    const referenceNumber = `BC-SUR-${String(store.customOrders.length + 101).padStart(4, '0')}`;
    const created: CustomCreationRequest = {
      id: `cus-${crypto.randomUUID()}`,
      referenceNumber,
      createdAt: now,
      status: 'nouvelle',
      customerName,
      customerPhone,
      garmentCategory,
      eventType,
      measurements: measurements || undefined,
      description,
      desiredDate: desiredDate || undefined,
      referenceImageUrl: referenceImageUrl || undefined,
    };
    store.customOrders.unshift(created);
    persistStore();
    res.status(201).json({ referenceNumber: created.referenceNumber, createdAt: created.createdAt });
  });

  app.post('/api/appointments', publicSubmitLimiter, (req, res) => {
    const customerName = cleanText(req.body?.customerName, 120);
    const customerPhone = cleanText(req.body?.customerPhone, 40);
    const preferredDate = cleanText(req.body?.preferredDate, 80);
    const serviceType = cleanText(req.body?.serviceType, 120);
    const notes = cleanText(req.body?.notes, 1000);

    if (!customerName || !customerPhone || !preferredDate || !serviceType) {
      res.status(400).json({
        error: 'Nom, téléphone, date souhaitée et type de prestation sont requis.',
      });
      return;
    }

    const now = new Date().toISOString();
    const referenceNumber = `BC-RDV-${String(store.appointments.length + 101).padStart(4, '0')}`;
    const created: AppointmentRequest = {
      id: `rdv-${crypto.randomUUID()}`,
      referenceNumber,
      createdAt: now,
      status: 'en_attente',
      customerName,
      customerPhone,
      preferredDate,
      serviceType,
      notes: notes || undefined,
    };
    store.appointments.unshift(created);
    persistStore();
    res.status(201).json({ referenceNumber: created.referenceNumber, createdAt: created.createdAt });
  });

  app.post('/api/contact', publicSubmitLimiter, (req, res) => {
    const name = cleanText(req.body?.name, 120);
    const email = cleanText(req.body?.email, 160);
    const phone = cleanText(req.body?.phone, 40);
    const subject = cleanText(req.body?.subject, 160);
    const message = cleanText(req.body?.message, 2000);

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
      res.status(400).json({
        error: 'Veuillez renseigner un nom, un e-mail valide, un objet et un message.',
      });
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
      res.status(400).json({ error: 'Le nom de la maison est requis.' });
      return;
    }
    const allowedDisplayFonts = ['Cormorant Garamond', 'Playfair Display', 'Plus Jakarta Sans'];
    const allowedBodyFonts = ['Plus Jakarta Sans', 'DM Sans'];
    const merged: SiteConfig = {
      ...store.config,
      companyName: cleanText(incoming.companyName, 120),
      founderName: cleanText(incoming.founderName ?? store.config.founderName, 120),
      sector: cleanText(incoming.sector ?? store.config.sector, 160),
      slogan: cleanText(incoming.slogan ?? store.config.slogan, 200),
      description: cleanText(incoming.description ?? store.config.description, 1000),
      heroKicker: cleanText(incoming.heroKicker ?? store.config.heroKicker, 160),
      heroTitle: cleanText(incoming.heroTitle ?? store.config.heroTitle, 200),
      heroDescription: cleanText(incoming.heroDescription ?? store.config.heroDescription, 600),
      heroPrimaryCta: cleanText(incoming.heroPrimaryCta ?? store.config.heroPrimaryCta, 80),
      heroSecondaryCta: cleanText(incoming.heroSecondaryCta ?? store.config.heroSecondaryCta, 80),
      houseIntroTitle: cleanText(incoming.houseIntroTitle ?? store.config.houseIntroTitle, 200),
      houseIntroText: cleanText(incoming.houseIntroText ?? store.config.houseIntroText, 1000),
      logoUrl:
        incoming.logoUrl === ''
          ? ''
          : sanitizeSafeUrl(incoming.logoUrl, store.config.logoUrl),
      heroImageUrl: sanitizeSafeUrl(incoming.heroImageUrl, store.config.heroImageUrl),
      aboutImageUrl: sanitizeSafeUrl(incoming.aboutImageUrl, store.config.aboutImageUrl),
      stylistPhotoUrl:
        incoming.stylistPhotoUrl === ''
          ? ''
          : sanitizeSafeUrl(
              incoming.stylistPhotoUrl !== undefined
                ? incoming.stylistPhotoUrl
                : store.config.stylistPhotoUrl,
              ''
            ),
      collectionsOverview: Array.isArray(incoming.collectionsOverview)
        ? store.config.collectionsOverview.map((existingCol) => {
            const match = incoming.collectionsOverview?.find((c) => c.slug === existingCol.slug);
            if (!match) return existingCol;
            return {
              ...existingCol,
              title: cleanText(match.title ?? existingCol.title, 100),
              subtitle: cleanText(match.subtitle ?? existingCol.subtitle, 160),
              description: cleanText(match.description ?? existingCol.description, 600),
              imageUrl: sanitizeSafeUrl(match.imageUrl, existingCol.imageUrl),
            };
          })
        : store.config.collectionsOverview,
      aboutHistory: cleanText(incoming.aboutHistory ?? store.config.aboutHistory, 1500),
      aboutVision: cleanText(incoming.aboutVision ?? store.config.aboutVision, 1000),
      aboutApproach: cleanText(incoming.aboutApproach ?? store.config.aboutApproach, 1000),
      aboutCraftsmanship: cleanText(incoming.aboutCraftsmanship ?? store.config.aboutCraftsmanship, 1000),
      aboutAfricanCommitment: cleanText(
        incoming.aboutAfricanCommitment ?? store.config.aboutAfricanCommitment,
        1000
      ),
      theme: {
        primaryColor: cleanHexColor(incoming.theme?.primaryColor, store.config.theme.primaryColor),
        secondaryColor: cleanHexColor(
          incoming.theme?.secondaryColor,
          store.config.theme.secondaryColor
        ),
        accentColor: cleanHexColor(incoming.theme?.accentColor, store.config.theme.accentColor),
        surfaceColor: cleanHexColor(incoming.theme?.surfaceColor, store.config.theme.surfaceColor),
        surfaceAltColor: cleanHexColor(
          incoming.theme?.surfaceAltColor,
          store.config.theme.surfaceAltColor
        ),
        textColor: cleanHexColor(incoming.theme?.textColor, store.config.theme.textColor),
        mutedColor: cleanHexColor(incoming.theme?.mutedColor, store.config.theme.mutedColor),
        displayFont: allowedDisplayFonts.includes(incoming.theme?.displayFont || '')
          ? (incoming.theme?.displayFont as string)
          : store.config.theme.displayFont,
        bodyFont: allowedBodyFonts.includes(incoming.theme?.bodyFont || '')
          ? (incoming.theme?.bodyFont as string)
          : store.config.theme.bodyFont,
      },
      contact: {
        ...store.config.contact,
        email: cleanText(incoming.contact?.email ?? store.config.contact.email, 160),
        phone: cleanText(incoming.contact?.phone ?? store.config.contact.phone, 50),
        whatsapp: cleanText(incoming.contact?.whatsapp ?? store.config.contact.whatsapp, 40),
        address: cleanText(incoming.contact?.address ?? store.config.contact.address, 240),
        city: cleanText(incoming.contact?.city ?? store.config.contact.city, 120),
        country: cleanText(incoming.contact?.country ?? store.config.contact.country, 120),
        hours: cleanText(incoming.contact?.hours ?? store.config.contact.hours, 180),
        socialLinks: {
          ...store.config.contact.socialLinks,
          instagram: sanitizeSafeUrl(incoming.contact?.socialLinks?.instagram, ''),
          facebook: sanitizeSafeUrl(incoming.contact?.socialLinks?.facebook, ''),
          tiktok: sanitizeSafeUrl(incoming.contact?.socialLinks?.tiktok, ''),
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
    if (!name) {
      res.status(400).json({ error: 'Le nom de la création est requis.' });
      return;
    }
    const collection: CollectionSlug =
      b.collection === 'homme' || b.collection === 'femme' || b.collection === 'enfant' || b.collection === 'special'
        ? b.collection
        : 'femme';
    const availability: ProductAvailability =
      b.availability === 'disponible' || b.availability === 'indisponible' ? b.availability : 'sur_commande';
    const category = store.categories.find((c) => c.id === b.categoryId) || store.categories.find((c) => c.type === 'product');
    const numericPrice = b.price !== null && b.price !== undefined && Number(b.price) >= 0 ? Number(b.price) : null;
    const created: ProductItem = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(b.slug || name) || `creation-${Date.now()}`,
      sku: cleanText(b.sku, 40) || `BC-${Date.now().toString().slice(-4)}`,
      name,
      collection,
      categoryId: category?.id || 'cat-femme',
      categoryName: category?.name || cleanText(b.categoryName, 80) || 'Femme',
      price: numericPrice,
      promoPrice:
        b.promoPrice !== null && b.promoPrice !== undefined && Number(b.promoPrice) > 0
          ? Number(b.promoPrice)
          : null,
      currency: cleanText(b.currency, 10) || 'FCFA',
      availability,
      stock: Math.max(0, Number(b.stock) || 0),
      sizes: cleanStringArray(b.sizes, 30),
      colors: cleanStringArray(b.colors, 50),
      fabrics: cleanStringArray(b.fabrics, 60),
      customizable: b.customizable !== false,
      published: b.published !== false,
      shortDescription: cleanText(b.shortDescription, 280),
      description: cleanText(b.description, 2000),
      imageUrl: sanitizeSafeUrl(b.imageUrl, INITIAL_DEMO_DATA.products[0].imageUrl),
      featured: Boolean(b.featured),
    };
    store.products.unshift(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Création introuvable.' });
      return;
    }
    const existing = store.products[idx];
    const b = req.body as Partial<ProductItem>;
    const category = store.categories.find((c) => c.id === (b.categoryId ?? existing.categoryId));
    const collection: CollectionSlug =
      b.collection === 'homme' ||
      b.collection === 'femme' ||
      b.collection === 'enfant' ||
      b.collection === 'special'
        ? b.collection
        : existing.collection;
    const availability: ProductAvailability =
      b.availability === 'disponible' ||
      b.availability === 'sur_commande' ||
      b.availability === 'indisponible'
        ? b.availability
        : existing.availability;
    const updated: ProductItem = {
      id: existing.id,
      name: cleanText(b.name ?? existing.name, 160),
      slug: slugify(b.slug || b.name || existing.name) || existing.slug,
      sku: cleanText(b.sku ?? existing.sku, 40),
      collection,
      categoryId: category?.id || existing.categoryId,
      categoryName: category?.name || existing.categoryName,
      price:
        b.price === null
          ? null
          : typeof b.price === 'number' && b.price >= 0
            ? b.price
            : existing.price,
      promoPrice:
        b.promoPrice === null
          ? null
          : typeof b.promoPrice === 'number' && b.promoPrice > 0
            ? b.promoPrice
            : existing.promoPrice,
      currency: cleanText(b.currency ?? existing.currency, 10) || 'FCFA',
      availability,
      stock: typeof b.stock === 'number' && b.stock >= 0 ? b.stock : existing.stock,
      sizes: Array.isArray(b.sizes) ? cleanStringArray(b.sizes, 30) : existing.sizes,
      colors: Array.isArray(b.colors) ? cleanStringArray(b.colors, 50) : existing.colors,
      fabrics: Array.isArray(b.fabrics) ? cleanStringArray(b.fabrics, 60) : existing.fabrics,
      customizable: typeof b.customizable === 'boolean' ? b.customizable : existing.customizable,
      published: typeof b.published === 'boolean' ? b.published : existing.published,
      shortDescription: cleanText(b.shortDescription ?? existing.shortDescription, 280),
      description: cleanText(b.description ?? existing.description, 2000),
      imageUrl:
        b.imageUrl === ''
          ? ''
          : sanitizeSafeUrl(b.imageUrl, existing.imageUrl),
      featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
    };
    store.products[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== req.params.id);
    if (store.products.length === before) {
      res.status(404).json({ error: 'Création introuvable.' });
      return;
    }
    persistStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const b = req.body as Partial<PortfolioProject>;
    const title = cleanText(b.title, 180);
    if (!title) {
      res.status(400).json({ error: 'Le titre est requis.' });
      return;
    }
    const collection: GalleryFilter =
      b.collection === 'homme' || b.collection === 'femme' || b.collection === 'enfant' || b.collection === 'special'
        ? b.collection
        : 'special';
    const created: PortfolioProject = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(b.slug || title) || `galerie-${Date.now()}`,
      title,
      collection,
      mediaType: b.mediaType || 'Création',
      categoryId: `gal-${collection}`,
      categoryName:
        collection === 'homme'
          ? 'Homme'
          : collection === 'femme'
            ? 'Femme'
            : collection === 'enfant'
              ? 'Enfant'
              : 'Créations spéciales',
      caption: cleanText(b.caption, 280),
      fabricsUsed: cleanText(b.fabricsUsed, 200),
      completionDate: cleanText(b.completionDate, 60) || 'Collection actuelle',
      summary: cleanText(b.summary, 400),
      details: cleanText(b.details, 1000),
      imageUrl: sanitizeSafeUrl(b.imageUrl, INITIAL_DEMO_DATA.projects[0].imageUrl),
      isDemoVisual: Boolean(b.isDemoVisual),
      published: b.published !== false,
      featured: Boolean(b.featured),
    };
    store.projects.unshift(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const idx = store.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Élément introuvable.' });
      return;
    }
    const existing = store.projects[idx];
    const b = req.body as Partial<PortfolioProject>;
    const collection: GalleryFilter =
      b.collection === 'homme' || b.collection === 'femme' || b.collection === 'enfant' || b.collection === 'special'
        ? b.collection
        : existing.collection;
    const allowedMediaTypes: PortfolioProject['mediaType'][] = [
      'Création',
      'Shooting',
      'Tissu & Broderie',
      'Atelier',
      'Défilé',
      'Avant / Après',
    ];
    const updated: PortfolioProject = {
      id: existing.id,
      title: cleanText(b.title ?? existing.title, 180),
      slug: slugify(b.slug || b.title || existing.title) || existing.slug,
      collection,
      mediaType: allowedMediaTypes.includes(b.mediaType as PortfolioProject['mediaType'])
        ? (b.mediaType as PortfolioProject['mediaType'])
        : existing.mediaType,
      categoryId: `gal-${collection}`,
      categoryName:
        collection === 'homme'
          ? 'Homme'
          : collection === 'femme'
            ? 'Femme'
            : collection === 'enfant'
              ? 'Enfant'
              : 'Créations spéciales',
      caption: cleanText(b.caption ?? existing.caption, 280),
      fabricsUsed: cleanText(b.fabricsUsed ?? existing.fabricsUsed, 200),
      completionDate: cleanText(b.completionDate ?? existing.completionDate, 60),
      summary: cleanText(b.summary ?? existing.summary, 400),
      details: cleanText(b.details ?? existing.details, 1000),
      imageUrl:
        b.imageUrl === ''
          ? ''
          : sanitizeSafeUrl(b.imageUrl, existing.imageUrl),
      isDemoVisual: typeof b.isDemoVisual === 'boolean' ? b.isDemoVisual : existing.isDemoVisual,
      published: typeof b.published === 'boolean' ? b.published : existing.published,
      featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
    };
    store.projects[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const before = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== req.params.id);
    if (store.projects.length === before) {
      res.status(404).json({ error: 'Élément introuvable.' });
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
      category: cleanText(b.category, 80) || 'Prestation couture',
      summary: cleanText(b.summary, 320),
      description: cleanText(b.description, 1500),
      deliverables: cleanStringArray(b.deliverables, 160),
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
      id: existing.id,
      number: cleanText(b.number ?? existing.number, 6),
      title: cleanText(b.title ?? existing.title, 160),
      category: cleanText(b.category ?? existing.category, 80),
      summary: cleanText(b.summary ?? existing.summary, 320),
      description: cleanText(b.description ?? existing.description, 1500),
      deliverables: Array.isArray(b.deliverables)
        ? cleanStringArray(b.deliverables, 160)
        : existing.deliverables,
      priceLabel: cleanText(b.priceLabel ?? existing.priceLabel, 80),
      duration: cleanText(b.duration ?? existing.duration, 80),
      imageUrl: sanitizeSafeUrl(b.imageUrl, existing.imageUrl || ''),
      featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
    };
    store.services[idx] = updated;
    persistStore();
    res.json(updated);
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    store.services = store.services.filter((s) => s.id !== req.params.id);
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
      res.status(400).json({ error: 'Nom du client et avis requis.' });
      return;
    }
    const created: TestimonialItem = {
      id: `test-${crypto.randomUUID().slice(0, 8)}`,
      authorName,
      authorRole: cleanText(b.authorRole, 120) || 'Client(e) BOB COUTURE',
      occasion: cleanText(b.occasion, 120),
      quote,
      published: b.published !== false,
    };
    store.testimonials.unshift(created);
    persistStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const idx = store.testimonials.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Avis introuvable.' });
      return;
    }
    const existing = store.testimonials[idx];
    const b = req.body as Partial<TestimonialItem>;
    const updated: TestimonialItem = {
      id: existing.id,
      authorName: cleanText(b.authorName ?? existing.authorName, 120),
      authorRole: cleanText(b.authorRole ?? existing.authorRole, 120),
      occasion: cleanText(b.occasion ?? existing.occasion, 120),
      quote: cleanText(b.quote ?? existing.quote, 800),
      published: typeof b.published === 'boolean' ? b.published : existing.published,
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

  app.patch('/api/admin/custom-orders/:id', requireAdmin, (req, res) => {
    const item = store.customOrders.find((o) => o.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Demande sur mesure introuvable.' });
      return;
    }
    const allowed: OrderStatus[] = ['nouvelle', 'en_cours', 'confirmee', 'annulee'];
    if (allowed.includes(req.body?.status)) {
      item.status = req.body.status;
      persistStore();
    }
    res.json(item);
  });

  app.patch('/api/admin/appointments/:id', requireAdmin, (req, res) => {
    const rdv = store.appointments.find((a) => a.id === req.params.id);
    if (!rdv) {
      res.status(404).json({ error: 'Rendez-vous introuvable.' });
      return;
    }
    const allowed: AppointmentRequest['status'][] = ['en_attente', 'confirme', 'termine', 'annule'];
    if (allowed.includes(req.body?.status)) {
      rdv.status = req.body.status;
      persistStore();
    }
    res.json(rdv);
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
    const distDir = path.resolve(APP_ROOT, 'dist');
    app.use('/api/*', (_req, res) => {
      res.status(404).json({ error: 'Route API introuvable.' });
    });
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`BOB COUTURE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
