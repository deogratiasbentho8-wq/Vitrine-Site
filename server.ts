import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_DEMO_DATA } from './src/config/siteConfig.ts';
import { createFileStore } from './server/fileStore.ts';
import { StoreError, type Store } from './server/store.ts';
import { createSupabaseStore, probeSupabaseSchema } from './server/supabaseStore.ts';
import type {
  AppointmentRequest,
  CategoryItem,
  CollectionSlug,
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
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 Mo

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
const SCHEMA_SQL_PATH = path.resolve(APP_ROOT, 'supabase', 'schema.sql');

const localStore: Store = createFileStore({
  dataDir: DATA_DIR,
  storePath: STORE_PATH,
});

const supabaseStore: Store | null = USE_SUPABASE
  ? createSupabaseStore({
      url: SUPABASE_URL,
      serviceRoleKey: SUPABASE_SERVICE_ROLE_KEY,
      localStorePath: STORE_PATH,
    })
  : null;

let store: Store = localStore;
let supabaseSchemaReady = false;
let supabaseMissingTables: string[] = [];
let lastSchemaCheckMs = 0;
const SCHEMA_RECHECK_INTERVAL_MS = 10_000;

async function refreshSupabaseState(force = false): Promise<void> {
  if (!USE_SUPABASE || !supabaseStore) {
    store = localStore;
    supabaseSchemaReady = false;
    supabaseMissingTables = [];
    return;
  }
  if (supabaseSchemaReady && !force) {
    return;
  }
  const now = Date.now();
  if (!force && lastSchemaCheckMs > 0 && now - lastSchemaCheckMs < SCHEMA_RECHECK_INTERVAL_MS) {
    return;
  }
  lastSchemaCheckMs = now;
  const status = await probeSupabaseSchema(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  if (status.ready) {
    await supabaseStore.init();
    supabaseSchemaReady = true;
    supabaseMissingTables = [];
    store = supabaseStore;
  } else if (status.missingTables.length > 0) {
    // Tables manquantes : bascule temporaire explicite vers le store local
    // afin que l'administrateur reste accessible jusqu'à l'exécution de supabase/schema.sql.
    supabaseSchemaReady = false;
    supabaseMissingTables = status.missingTables;
    store = localStore;
  } else if (!supabaseSchemaReady) {
    // Erreur transitoire ou clé invalide avant initialisation : conserver supabaseStore
    // pour remonter explicitement l'erreur sans la masquer.
    supabaseMissingTables = [];
    store = supabaseStore;
  }
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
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

async function getAuthMode(): Promise<'env' | 'claimed' | 'unclaimed'> {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return 'env';
  }
  const existingHash = await store.getAdminCredentialHash();
  if (existingHash) {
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
  const dataMatch = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(trimmed);
  if (dataMatch) {
    const bytes = Buffer.from(dataMatch[2], 'base64').byteLength;
    if (bytes > 0 && bytes <= MAX_IMAGE_BYTES) {
      return trimmed;
    }
    throw new StoreError('L’image dépasse la taille maximale autorisée de 5 Mo.', 400);
  }
  if (trimmed.startsWith('data:')) {
    throw new StoreError(
      'Format d’image non supporté. Utilisez WebP, JPEG ou PNG (5 Mo max).',
      400
    );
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

async function startServer() {
  await localStore.init();
  await refreshSupabaseState(true);

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'bob-couture',
      backendMode: store.mode,
      supabaseConfigured: USE_SUPABASE,
      ...(USE_SUPABASE
        ? {
            supabaseSchemaReady,
            supabaseMissingTables,
          }
        : {}),
    });
  });

  app.get(
    '/api/public-data',
    asyncHandler(async (_req, res) => {
      await refreshSupabaseState(false);
      res.json(await store.getPublicData());
    })
  );

  app.get(
    '/api/auth/status',
    asyncHandler(async (req, res) => {
      await refreshSupabaseState(false);
      const token = extractBearerToken(req);
      res.json({
        authenticated: verifySessionToken(token),
        mode: await getAuthMode(),
        backendMode: store.mode,
        supabaseConfigured: USE_SUPABASE,
        ...(USE_SUPABASE
          ? {
              supabaseSchemaReady,
              supabaseMissingTables,
            }
          : {}),
      });
    })
  );

  app.post(
    '/api/auth/setup',
    authLimiter,
    asyncHandler(async (req, res) => {
      if ((await getAuthMode()) !== 'unclaimed') {
        res.status(409).json({ error: 'Un mot de passe administrateur est déjà configuré.' });
        return;
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (passcode.length < 8) {
        res
          .status(400)
          .json({ error: 'Le mot de passe administrateur doit contenir au moins 8 caractères.' });
        return;
      }
      await store.setAdminCredentialHash(hashPasscode(passcode));
      res.status(201).json({ token: signSessionToken() });
    })
  );

  app.post(
    '/api/auth/login',
    authLimiter,
    asyncHandler(async (req, res) => {
      const mode = await getAuthMode();
      if (mode === 'unclaimed') {
        res
          .status(400)
          .json({ error: 'Veuillez d’abord initialiser le mot de passe administrateur.' });
        return;
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (!passcode) {
        res.status(400).json({ error: 'Mot de passe requis.' });
        return;
      }
      let valid = false;
      if (mode === 'env') {
        valid = verifyConstantTimeString(passcode, process.env.ADMIN_PASSCODE!.trim());
      } else {
        const storedHash = await store.getAdminCredentialHash();
        valid = Boolean(storedHash && verifyScryptPasscode(passcode, storedHash));
      }

      if (!valid) {
        res.status(401).json({ error: 'Mot de passe administrateur incorrect.' });
        return;
      }
      res.json({ token: signSessionToken() });
    })
  );

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  app.post(
    '/api/orders',
    publicSubmitLimiter,
    asyncHandler(async (req, res) => {
      const customerName = cleanText(req.body?.customerName, 120);
      const customerPhone = cleanText(req.body?.customerPhone, 40);
      const customerEmail = cleanText(req.body?.customerEmail, 160);
      const deliveryAddress = cleanText(req.body?.deliveryAddress, 300);
      const notes = cleanText(req.body?.notes, 600);
      const source =
        req.body?.source === 'boutique' || req.body?.source === 'devis'
          ? req.body.source
          : 'whatsapp';
      const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

      if (!customerName || !customerPhone || rawItems.length === 0 || rawItems.length > 50) {
        res.status(400).json({ error: 'Nom, téléphone et au moins un article sont requis.' });
        return;
      }

      const publishedProducts = await store.getProducts({ publishedOnly: true });
      let hasQuoteItem = false;
      const items: OrderRequest['items'] = [];

      for (const raw of rawItems) {
        const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        const productId = cleanText(item.productId, 80);
        const catalogMatch = productId
          ? publishedProducts.find((p) => p.id === productId && p.published !== false)
          : undefined;

        if (!catalogMatch) {
          res.status(400).json({ error: 'Création introuvable' });
          return;
        }

        const quantity = Math.max(1, Math.min(99, Math.trunc(Number(item.quantity)) || 1));
        const hasCatalogPrice =
          (catalogMatch.promoPrice !== null && catalogMatch.promoPrice !== undefined) ||
          (catalogMatch.price !== null && catalogMatch.price !== undefined);
        const unitPrice = hasCatalogPrice
          ? Math.max(0, Number(catalogMatch.promoPrice ?? catalogMatch.price) || 0)
          : 0;

        if (!hasCatalogPrice) {
          hasQuoteItem = true;
        }

        items.push({
          productId: catalogMatch.id,
          productName: catalogMatch.name,
          quantity,
          unitPrice,
          selectedSize: cleanText(item.selectedSize, 40) || undefined,
          selectedColor: cleanText(item.selectedColor, 60) || undefined,
        });
      }

      const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
      const totalLabel = hasQuoteItem || totalAmount === 0 ? 'sur devis' : undefined;

      const created = await store.createOrder({
        customerName,
        customerPhone,
        customerEmail: customerEmail || undefined,
        deliveryAddress: deliveryAddress || undefined,
        notes: notes || undefined,
        items,
        totalAmount,
        ...(totalLabel ? { totalLabel } : {}),
        currency: cleanText(req.body?.currency, 10) || publishedProducts[0]?.currency || 'FCFA',
        source,
      });

      res.status(201).json({
        orderNumber: created.orderNumber,
        createdAt: created.createdAt,
        totalAmount: created.totalAmount,
        ...(created.totalLabel ? { totalLabel: created.totalLabel } : {}),
      });
    })
  );

  app.post(
    '/api/custom-orders',
    publicSubmitLimiter,
    asyncHandler(async (req, res) => {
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
          error:
            'Veuillez renseigner votre nom, téléphone, catégorie, type d’événement et description.',
        });
        return;
      }

      const created = await store.createCustomOrder({
        customerName,
        customerPhone,
        garmentCategory,
        eventType,
        measurements: measurements || undefined,
        description,
        desiredDate: desiredDate || undefined,
        referenceImageUrl: referenceImageUrl || undefined,
      });
      res.status(201).json({
        referenceNumber: created.referenceNumber,
        createdAt: created.createdAt,
      });
    })
  );

  app.post(
    '/api/appointments',
    publicSubmitLimiter,
    asyncHandler(async (req, res) => {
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

      const created = await store.createAppointment({
        customerName,
        customerPhone,
        preferredDate,
        serviceType,
        notes: notes || undefined,
      });
      res.status(201).json({
        referenceNumber: created.referenceNumber,
        createdAt: created.createdAt,
      });
    })
  );

  app.post(
    '/api/contact',
    publicSubmitLimiter,
    asyncHandler(async (req, res) => {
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

      const entry = await store.createMessage({
        name,
        email,
        phone,
        subject,
        message,
      });
      res.status(201).json({ id: entry.id, createdAt: entry.createdAt });
    })
  );

  // Routes protégées d'administration
  app.get(
    '/api/admin/data',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      await refreshSupabaseState(false);
      res.json(await store.getAdminData());
    })
  );

  app.get(
    '/api/admin/supabase-schema',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      if (!fs.existsSync(SCHEMA_SQL_PATH)) {
        res.status(404).json({ error: 'Fichier supabase/schema.sql introuvable sur le serveur.' });
        return;
      }
      const sql = fs.readFileSync(SCHEMA_SQL_PATH, 'utf8');
      res.json({ sql });
    })
  );

  app.post(
    '/api/admin/check-supabase',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      await refreshSupabaseState(true);
      res.json({
        backendMode: store.mode,
        supabaseConfigured: USE_SUPABASE,
        supabaseSchemaReady,
        supabaseMissingTables,
      });
    })
  );

  app.put(
    '/api/admin/config',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const incoming = req.body as Partial<SiteConfig>;
      if (!incoming || typeof incoming.companyName !== 'string' || !incoming.companyName.trim()) {
        res.status(400).json({ error: 'Le nom de la maison est requis.' });
        return;
      }
      const current = await store.getConfig();
      const allowedDisplayFonts = ['Cormorant Garamond', 'Playfair Display', 'Plus Jakarta Sans'];
      const allowedBodyFonts = ['Plus Jakarta Sans', 'DM Sans'];
      const merged: SiteConfig = {
        ...current,
        companyName: cleanText(incoming.companyName, 120),
        founderName: cleanText(incoming.founderName ?? current.founderName, 120),
        sector: cleanText(incoming.sector ?? current.sector, 160),
        slogan: cleanText(incoming.slogan ?? current.slogan, 200),
        description: cleanText(incoming.description ?? current.description, 1000),
        heroKicker: cleanText(incoming.heroKicker ?? current.heroKicker, 160),
        heroTitle: cleanText(incoming.heroTitle ?? current.heroTitle, 200),
        heroDescription: cleanText(incoming.heroDescription ?? current.heroDescription, 600),
        heroPrimaryCta: cleanText(incoming.heroPrimaryCta ?? current.heroPrimaryCta, 80),
        heroSecondaryCta: cleanText(incoming.heroSecondaryCta ?? current.heroSecondaryCta, 80),
        houseIntroTitle: cleanText(incoming.houseIntroTitle ?? current.houseIntroTitle, 200),
        houseIntroText: cleanText(incoming.houseIntroText ?? current.houseIntroText, 1000),
        logoUrl:
          incoming.logoUrl === '' ? '' : sanitizeSafeUrl(incoming.logoUrl, current.logoUrl),
        heroImageUrl: sanitizeSafeUrl(incoming.heroImageUrl, current.heroImageUrl),
        aboutImageUrl: sanitizeSafeUrl(incoming.aboutImageUrl, current.aboutImageUrl),
        stylistPhotoUrl:
          incoming.stylistPhotoUrl === ''
            ? ''
            : sanitizeSafeUrl(
                incoming.stylistPhotoUrl !== undefined
                  ? incoming.stylistPhotoUrl
                  : current.stylistPhotoUrl,
                ''
              ),
        collectionsOverview: Array.isArray(incoming.collectionsOverview)
          ? current.collectionsOverview.map((existingCol) => {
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
          : current.collectionsOverview,
        aboutHistory: cleanText(incoming.aboutHistory ?? current.aboutHistory, 1500),
        aboutVision: cleanText(incoming.aboutVision ?? current.aboutVision, 1000),
        aboutApproach: cleanText(incoming.aboutApproach ?? current.aboutApproach, 1000),
        aboutCraftsmanship: cleanText(
          incoming.aboutCraftsmanship ?? current.aboutCraftsmanship,
          1000
        ),
        aboutAfricanCommitment: cleanText(
          incoming.aboutAfricanCommitment ?? current.aboutAfricanCommitment,
          1000
        ),
        theme: {
          primaryColor: cleanHexColor(incoming.theme?.primaryColor, current.theme.primaryColor),
          secondaryColor: cleanHexColor(
            incoming.theme?.secondaryColor,
            current.theme.secondaryColor
          ),
          accentColor: cleanHexColor(incoming.theme?.accentColor, current.theme.accentColor),
          surfaceColor: cleanHexColor(incoming.theme?.surfaceColor, current.theme.surfaceColor),
          surfaceAltColor: cleanHexColor(
            incoming.theme?.surfaceAltColor,
            current.theme.surfaceAltColor
          ),
          textColor: cleanHexColor(incoming.theme?.textColor, current.theme.textColor),
          mutedColor: cleanHexColor(incoming.theme?.mutedColor, current.theme.mutedColor),
          displayFont: allowedDisplayFonts.includes(incoming.theme?.displayFont || '')
            ? (incoming.theme?.displayFont as string)
            : current.theme.displayFont,
          bodyFont: allowedBodyFonts.includes(incoming.theme?.bodyFont || '')
            ? (incoming.theme?.bodyFont as string)
            : current.theme.bodyFont,
        },
        contact: {
          ...current.contact,
          email: cleanText(incoming.contact?.email ?? current.contact.email, 160),
          phone: cleanText(incoming.contact?.phone ?? current.contact.phone, 50),
          whatsapp: cleanText(incoming.contact?.whatsapp ?? current.contact.whatsapp, 40),
          address: cleanText(incoming.contact?.address ?? current.contact.address, 240),
          city: cleanText(incoming.contact?.city ?? current.contact.city, 120),
          country: cleanText(incoming.contact?.country ?? current.contact.country, 120),
          hours: cleanText(incoming.contact?.hours ?? current.contact.hours, 180),
          socialLinks: {
            ...current.contact.socialLinks,
            instagram: sanitizeSafeUrl(incoming.contact?.socialLinks?.instagram, ''),
            facebook: sanitizeSafeUrl(incoming.contact?.socialLinks?.facebook, ''),
            tiktok: sanitizeSafeUrl(incoming.contact?.socialLinks?.tiktok, ''),
            pinterest: sanitizeSafeUrl(incoming.contact?.socialLinks?.pinterest, ''),
            website: sanitizeSafeUrl(incoming.contact?.socialLinks?.website, ''),
          },
        },
        updatedAt: new Date().toISOString(),
      };
      const saved = await store.updateConfig(merged);
      res.json(saved);
    })
  );

  app.post(
    '/api/admin/products',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const b = req.body as Partial<ProductItem>;
      const name = cleanText(b.name, 160);
      if (!name) {
        res.status(400).json({ error: 'Le nom de la création est requis.' });
        return;
      }
      const categories = await store.getCategories();
      const collection: CollectionSlug =
        b.collection === 'homme' ||
        b.collection === 'femme' ||
        b.collection === 'enfant' ||
        b.collection === 'special'
          ? b.collection
          : 'femme';
      const availability: ProductAvailability =
        b.availability === 'disponible' || b.availability === 'indisponible'
          ? b.availability
          : 'sur_commande';
      const category =
        categories.find((c) => c.id === b.categoryId) ||
        categories.find((c) => c.type === 'product');
      const numericPrice =
        b.price !== null && b.price !== undefined && Number(b.price) >= 0 ? Number(b.price) : null;
      const created = await store.createProduct({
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
      });
      res.status(201).json(created);
    })
  );

  app.put(
    '/api/admin/products/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const existing = await store.getProductById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Création introuvable.' });
        return;
      }
      const b = req.body as Partial<ProductItem>;
      const categories = await store.getCategories();
      const category = categories.find((c) => c.id === (b.categoryId ?? existing.categoryId));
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
      const updated = await store.updateProduct(existing.id, {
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
        imageUrl: b.imageUrl === '' ? '' : sanitizeSafeUrl(b.imageUrl, existing.imageUrl),
        featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
      });
      res.json(updated);
    })
  );

  app.delete(
    '/api/admin/products/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const deleted = await store.deleteProduct(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Création introuvable.' });
        return;
      }
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/admin/projects',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const b = req.body as Partial<PortfolioProject>;
      const title = cleanText(b.title, 180);
      if (!title) {
        res.status(400).json({ error: 'Le titre est requis.' });
        return;
      }
      const collection: GalleryFilter =
        b.collection === 'homme' ||
        b.collection === 'femme' ||
        b.collection === 'enfant' ||
        b.collection === 'special'
          ? b.collection
          : 'special';
      const created = await store.createProject({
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
      });
      res.status(201).json(created);
    })
  );

  app.put(
    '/api/admin/projects/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const existing = await store.getProjectById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Élément introuvable.' });
        return;
      }
      const b = req.body as Partial<PortfolioProject>;
      const collection: GalleryFilter =
        b.collection === 'homme' ||
        b.collection === 'femme' ||
        b.collection === 'enfant' ||
        b.collection === 'special'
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
      const updated = await store.updateProject(existing.id, {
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
        imageUrl: b.imageUrl === '' ? '' : sanitizeSafeUrl(b.imageUrl, existing.imageUrl),
        isDemoVisual: typeof b.isDemoVisual === 'boolean' ? b.isDemoVisual : existing.isDemoVisual,
        published: typeof b.published === 'boolean' ? b.published : existing.published,
        featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
      });
      res.json(updated);
    })
  );

  app.delete(
    '/api/admin/projects/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const deleted = await store.deleteProject(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Élément introuvable.' });
        return;
      }
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/admin/services',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const b = req.body as Partial<ServiceItem>;
      const title = cleanText(b.title, 160);
      if (!title) {
        res.status(400).json({ error: 'Le titre du service est requis.' });
        return;
      }
      const existingServices = await store.getServices();
      const created = await store.createService({
        id: `srv-${crypto.randomUUID().slice(0, 8)}`,
        number: cleanText(b.number, 6) || String(existingServices.length + 1).padStart(2, '0'),
        title,
        category: cleanText(b.category, 80) || 'Prestation couture',
        summary: cleanText(b.summary, 320),
        description: cleanText(b.description, 1500),
        deliverables: cleanStringArray(b.deliverables, 160),
        priceLabel: cleanText(b.priceLabel, 80),
        duration: cleanText(b.duration, 80),
        imageUrl: sanitizeSafeUrl(b.imageUrl, INITIAL_DEMO_DATA.services[0].imageUrl || ''),
        featured: b.featured !== false,
      });
      res.status(201).json(created);
    })
  );

  app.put(
    '/api/admin/services/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const existing = await store.getServiceById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Service introuvable.' });
        return;
      }
      const b = req.body as Partial<ServiceItem>;
      const updated = await store.updateService(existing.id, {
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
      });
      res.json(updated);
    })
  );

  app.delete(
    '/api/admin/services/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      await store.deleteService(req.params.id);
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/admin/categories',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const name = cleanText(req.body?.name, 80);
      const type = req.body?.type === 'portfolio' ? 'portfolio' : 'product';
      if (!name) {
        res.status(400).json({ error: 'Nom de catégorie requis.' });
        return;
      }
      const created: CategoryItem = await store.createCategory({
        id: `cat-${crypto.randomUUID().slice(0, 8)}`,
        name,
        slug: slugify(name) || `cat-${Date.now()}`,
        type,
        description: cleanText(req.body?.description, 200),
      });
      res.status(201).json(created);
    })
  );

  app.delete(
    '/api/admin/categories/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      await store.deleteCategory(req.params.id);
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/admin/testimonials',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const b = req.body as Partial<TestimonialItem>;
      const authorName = cleanText(b.authorName, 120);
      const quote = cleanText(b.quote, 800);
      if (!authorName || !quote) {
        res.status(400).json({ error: 'Nom du client et avis requis.' });
        return;
      }
      const created = await store.createTestimonial({
        id: `test-${crypto.randomUUID().slice(0, 8)}`,
        authorName,
        authorRole: cleanText(b.authorRole, 120) || 'Client(e) BOB COUTURE',
        occasion: cleanText(b.occasion, 120),
        quote,
        published: b.published !== false,
      });
      res.status(201).json(created);
    })
  );

  app.put(
    '/api/admin/testimonials/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const existing = await store.getTestimonialById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Avis introuvable.' });
        return;
      }
      const b = req.body as Partial<TestimonialItem>;
      const updated = await store.updateTestimonial(existing.id, {
        id: existing.id,
        authorName: cleanText(b.authorName ?? existing.authorName, 120),
        authorRole: cleanText(b.authorRole ?? existing.authorRole, 120),
        occasion: cleanText(b.occasion ?? existing.occasion, 120),
        quote: cleanText(b.quote ?? existing.quote, 800),
        published: typeof b.published === 'boolean' ? b.published : existing.published,
      });
      res.json(updated);
    })
  );

  app.delete(
    '/api/admin/testimonials/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      await store.deleteTestimonial(req.params.id);
      res.json({ ok: true });
    })
  );

  app.patch(
    '/api/admin/orders/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const allowed: OrderStatus[] = ['nouvelle', 'en_cours', 'confirmee', 'annulee'];
      if (!allowed.includes(req.body?.status)) {
        res.status(400).json({ error: 'Statut de commande invalide.' });
        return;
      }
      const updated = await store.updateOrderStatus(req.params.id, req.body.status);
      if (!updated) {
        res.status(404).json({ error: 'Commande introuvable.' });
        return;
      }
      res.json(updated);
    })
  );

  app.patch(
    '/api/admin/custom-orders/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const allowed: OrderStatus[] = ['nouvelle', 'en_cours', 'confirmee', 'annulee'];
      if (!allowed.includes(req.body?.status)) {
        res.status(400).json({ error: 'Statut de demande invalide.' });
        return;
      }
      const updated = await store.updateCustomOrderStatus(req.params.id, req.body.status);
      if (!updated) {
        res.status(404).json({ error: 'Demande sur mesure introuvable.' });
        return;
      }
      res.json(updated);
    })
  );

  app.patch(
    '/api/admin/appointments/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const allowed: AppointmentRequest['status'][] = [
        'en_attente',
        'confirme',
        'termine',
        'annule',
      ];
      if (!allowed.includes(req.body?.status)) {
        res.status(400).json({ error: 'Statut de rendez-vous invalide.' });
        return;
      }
      const updated = await store.updateAppointmentStatus(req.params.id, req.body.status);
      if (!updated) {
        res.status(404).json({ error: 'Rendez-vous introuvable.' });
        return;
      }
      res.json(updated);
    })
  );

  app.patch(
    '/api/admin/messages/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      if (req.body?.status !== 'nouveau' && req.body?.status !== 'traite') {
        res.status(400).json({ error: 'Statut de message invalide.' });
        return;
      }
      const updated = await store.updateMessageStatus(req.params.id, req.body.status);
      if (!updated) {
        res.status(404).json({ error: 'Message introuvable.' });
        return;
      }
      res.json(updated);
    })
  );

  app.post(
    '/api/admin/reset-demo',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json(await store.resetDemoData());
    })
  );

  app.post(
    '/api/admin/import-local-to-supabase',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      if (!store.importLocalToSupabase) {
        res.status(400).json({
          error:
            'Le serveur fonctionne actuellement en mode local. Définissez SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sur le serveur pour importer vers Supabase.',
        });
        return;
      }
      const summary = await store.importLocalToSupabase();
      res.json(summary);
    })
  );

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof StoreError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Erreur serveur interne.' });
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
    console.log(
      `BOB COUTURE server listening on http://0.0.0.0:${PORT} (mode: ${store.mode})`
    );
  });
}

startServer().catch(() => {
  console.error('Failed to start BOB COUTURE server.');
  process.exit(1);
});
