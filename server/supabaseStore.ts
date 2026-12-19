import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import { INITIAL_DEMO_DATA } from '../src/config/siteConfig.ts';
import type {
  AdminStudioData,
  AppointmentRequest,
  CategoryItem,
  ContactMessage,
  CustomCreationRequest,
  OrderRequest,
  OrderStatus,
  PortfolioProject,
  ProductItem,
  PublicStudioData,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from '../src/types/index.ts';
import { readLocalStoreFile } from './fileStore.ts';
import {
  sanitizePublicConfig,
  StoreError,
  type ImportLocalSummary,
  type Store,
} from './store.ts';

const MEDIA_BUCKET = 'bob-couture-media';
const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5 Mo
const ALLOWED_MIME_TYPES = ['image/webp', 'image/jpeg', 'image/png'] as const;
const SITE_CONFIG_ID = 'bob-couture';
const ADMIN_HASH_KEY = 'admin_credential_hash';
const LOCAL_IMPORT_KEY = 'local_import_completed';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toValidUuid(id: string | undefined): string {
  if (id && UUID_REGEX.test(id)) return id;
  const seed = id || crypto.randomUUID();
  const hex = crypto.createHash('sha256').update(seed).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function throwSafeDbError(
  context: string,
  error: { message?: string; code?: string; hint?: string } | null
): never {
  if (!error) {
    throw new StoreError(`Erreur base de données (${context}).`, 500);
  }
  const code = error.code || '';
  const msg = error.message || '';
  if (code === '23505') {
    throw new StoreError('Un élément avec le même identifiant ou slug existe déjà.', 409);
  }
  if (code === '23514' || code === '22P02') {
    throw new StoreError(msg || 'Données invalides pour le schéma Supabase.', 400);
  }
  if (msg.includes('Création introuvable')) {
    throw new StoreError('Création introuvable', 400);
  }
  if (code === '42P01' || code === 'PGRST205') {
    throw new StoreError(
      `Table Supabase manquante (${context}). Exécutez supabase/schema.sql dans le SQL Editor de Supabase.`,
      500
    );
  }
  if (code === '42703' || code === 'PGRST204') {
    throw new StoreError(
      `Colonne Supabase manquante (${context}). Ré-exécutez supabase/schema.sql pour mettre à jour le schéma.`,
      500
    );
  }
  if (code === '42501' || /permission denied|row-level security/i.test(msg)) {
    throw new StoreError(
      `Accès refusé par Supabase (${context}). Vérifiez que SUPABASE_SERVICE_ROLE_KEY est bien la clé service_role (et non la clé anon).`,
      500
    );
  }
  if (/invalid api key|jwt|apikey/i.test(msg) || code === 'PGRST301') {
    throw new StoreError(
      'Clé SUPABASE_SERVICE_ROLE_KEY invalide ou non reconnue par Supabase.',
      500
    );
  }
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|timeout/i.test(msg)) {
    throw new StoreError(
      `Impossible de joindre Supabase (${context}). Vérifiez SUPABASE_URL.`,
      500
    );
  }
  console.error(`[supabase:${context}]`, code || 'NO_CODE', msg.slice(0, 200));
  throw new StoreError(
    `Erreur lors de l’opération Supabase (${context})${code ? ` [${code}]` : ''}.`,
    500
  );
}

function mapCategoryRow(row: Record<string, unknown>): CategoryItem {
  return {
    id: String(row.id || ''),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    type: row.type === 'portfolio' ? 'portfolio' : 'product',
    description: typeof row.description === 'string' ? row.description : '',
  };
}

function toCategoryRow(cat: CategoryItem) {
  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    type: cat.type,
    description: cat.description || '',
  };
}

function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id || ''),
    number: String(row.number || ''),
    title: String(row.title || ''),
    category: String(row.category || ''),
    summary: String(row.summary || ''),
    description: String(row.description || ''),
    deliverables: Array.isArray(row.deliverables) ? (row.deliverables as string[]) : [],
    priceLabel: typeof row.price_label === 'string' ? row.price_label : undefined,
    duration: typeof row.duration === 'string' ? row.duration : undefined,
    imageUrl: typeof row.image_url === 'string' ? row.image_url : undefined,
    featured: Boolean(row.featured),
  };
}

function toServiceRow(srv: ServiceItem) {
  return {
    id: srv.id,
    number: srv.number,
    title: srv.title,
    category: srv.category,
    summary: srv.summary,
    description: srv.description,
    deliverables: srv.deliverables,
    price_label: srv.priceLabel || null,
    duration: srv.duration || null,
    image_url: srv.imageUrl || null,
    featured: Boolean(srv.featured),
    published: true,
  };
}

function mapProductRow(row: Record<string, unknown>): ProductItem {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    sku: String(row.sku || ''),
    name: String(row.name || ''),
    collection: (row.collection as ProductItem['collection']) || 'femme',
    categoryId: typeof row.category_id === 'string' ? row.category_id : '',
    categoryName: String(row.category_name || ''),
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    promoPrice:
      row.promo_price !== null && row.promo_price !== undefined ? Number(row.promo_price) : null,
    currency: String(row.currency || 'FCFA'),
    availability: (row.availability as ProductItem['availability']) || 'sur_commande',
    stock: Number(row.stock || 0),
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : [],
    colors: Array.isArray(row.colors) ? (row.colors as string[]) : [],
    fabrics: Array.isArray(row.fabrics) ? (row.fabrics as string[]) : [],
    customizable: row.customizable !== false,
    published: row.published !== false,
    shortDescription: String(row.short_description || ''),
    description: String(row.description || ''),
    imageUrl: String(row.image_url || ''),
    featured: Boolean(row.featured),
  };
}

function toProductRow(prod: ProductItem, validCategoryIds?: Set<string>) {
  const categoryId =
    prod.categoryId && (!validCategoryIds || validCategoryIds.has(prod.categoryId))
      ? prod.categoryId
      : null;
  return {
    id: prod.id,
    slug: prod.slug,
    sku: prod.sku,
    name: prod.name,
    collection: prod.collection,
    category_id: categoryId,
    category_name: prod.categoryName,
    price: prod.price,
    promo_price: prod.promoPrice ?? null,
    currency: prod.currency,
    availability: prod.availability,
    stock: prod.stock,
    sizes: prod.sizes,
    colors: prod.colors,
    fabrics: prod.fabrics,
    customizable: prod.customizable,
    published: prod.published,
    short_description: prod.shortDescription,
    description: prod.description,
    image_url: prod.imageUrl,
    featured: prod.featured,
  };
}

function mapProjectRow(row: Record<string, unknown>): PortfolioProject {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    collection: (row.collection as PortfolioProject['collection']) || 'special',
    mediaType: (row.media_type as PortfolioProject['mediaType']) || 'Création',
    categoryId: typeof row.category_id === 'string' ? row.category_id : '',
    categoryName: String(row.category_name || ''),
    caption: String(row.caption || ''),
    fabricsUsed: String(row.fabrics_used || ''),
    completionDate: String(row.completion_date || ''),
    summary: String(row.summary || ''),
    details: String(row.details || ''),
    imageUrl: String(row.image_url || ''),
    isDemoVisual: Boolean(row.is_demo_visual),
    published: row.published !== false,
    featured: Boolean(row.featured),
  };
}

function toProjectRow(proj: PortfolioProject, validCategoryIds?: Set<string>) {
  const categoryId =
    proj.categoryId && (!validCategoryIds || validCategoryIds.has(proj.categoryId))
      ? proj.categoryId
      : null;
  return {
    id: proj.id,
    slug: proj.slug,
    title: proj.title,
    collection: proj.collection,
    media_type: proj.mediaType,
    category_id: categoryId,
    category_name: proj.categoryName,
    caption: proj.caption,
    fabrics_used: proj.fabricsUsed,
    completion_date: proj.completionDate,
    summary: proj.summary,
    details: proj.details,
    image_url: proj.imageUrl,
    is_demo_visual: proj.isDemoVisual,
    published: proj.published,
    featured: proj.featured,
  };
}

function mapTestimonialRow(row: Record<string, unknown>): TestimonialItem {
  return {
    id: String(row.id || ''),
    authorName: String(row.author_name || ''),
    authorRole: String(row.author_role || ''),
    occasion: typeof row.occasion === 'string' ? row.occasion : '',
    quote: String(row.quote || ''),
    published: row.published !== false,
  };
}

function toTestimonialRow(t: TestimonialItem) {
  return {
    id: t.id,
    author_name: t.authorName,
    author_role: t.authorRole,
    occasion: t.occasion || '',
    quote: t.quote,
    published: t.published,
  };
}

function mapOrderRow(row: Record<string, unknown>): OrderRequest {
  return {
    id: String(row.id || ''),
    orderNumber: String(row.order_number || ''),
    createdAt: String(row.created_at || ''),
    status: (row.status as OrderStatus) || 'nouvelle',
    customerName: String(row.customer_name || ''),
    customerPhone: String(row.customer_phone || ''),
    customerEmail: typeof row.customer_email === 'string' ? row.customer_email : undefined,
    deliveryAddress: typeof row.delivery_address === 'string' ? row.delivery_address : undefined,
    notes: typeof row.notes === 'string' ? row.notes : undefined,
    items: Array.isArray(row.items) ? (row.items as OrderRequest['items']) : [],
    totalAmount: Number(row.total_amount || 0),
    totalLabel: typeof row.total_label === 'string' ? row.total_label : undefined,
    currency: String(row.currency || 'FCFA'),
    source: (row.source as OrderRequest['source']) || 'whatsapp',
  };
}

function mapCustomOrderRow(row: Record<string, unknown>): CustomCreationRequest {
  return {
    id: String(row.id || ''),
    referenceNumber: String(row.reference_number || ''),
    createdAt: String(row.created_at || ''),
    status: (row.status as OrderStatus) || 'nouvelle',
    customerName: String(row.customer_name || ''),
    customerPhone: String(row.customer_phone || ''),
    garmentCategory: String(row.garment_category || ''),
    eventType: String(row.event_type || ''),
    measurements: typeof row.measurements === 'string' ? row.measurements : undefined,
    description: String(row.description || ''),
    desiredDate: typeof row.desired_date === 'string' ? row.desired_date : undefined,
    referenceImageUrl:
      typeof row.reference_image_url === 'string' ? row.reference_image_url : undefined,
  };
}

function mapAppointmentRow(row: Record<string, unknown>): AppointmentRequest {
  return {
    id: String(row.id || ''),
    referenceNumber: String(row.reference_number || ''),
    createdAt: String(row.created_at || ''),
    status: (row.status as AppointmentRequest['status']) || 'en_attente',
    customerName: String(row.customer_name || ''),
    customerPhone: String(row.customer_phone || ''),
    preferredDate: String(row.preferred_date || ''),
    serviceType: String(row.service_type || ''),
    notes: typeof row.notes === 'string' ? row.notes : undefined,
  };
}

function mapMessageRow(row: Record<string, unknown>): ContactMessage {
  return {
    id: String(row.id || ''),
    createdAt: String(row.created_at || ''),
    name: String(row.name || ''),
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    subject: String(row.subject || ''),
    message: String(row.message || ''),
    status: (row.status as ContactMessage['status']) || 'nouveau',
  };
}

export function createSupabaseStore(options: {
  url: string;
  serviceRoleKey: string;
  localStorePath: string;
}): Store {
  const client: SupabaseClient = createClient(options.url, options.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  async function ensureMediaBucket(): Promise<void> {
    const { error } = await client.storage.createBucket(MEDIA_BUCKET, {
      public: true,
      fileSizeLimit: MAX_MEDIA_BYTES,
      allowedMimeTypes: [...ALLOWED_MIME_TYPES],
    });
    if (error && !/already exists/i.test(error.message || '')) {
      throw new StoreError('Impossible d’initialiser le bucket média Supabase.', 500);
    }
  }

  async function uploadMediaIfDataUrl(value: string | undefined, folder: string): Promise<string> {
    const url = (value || '').trim();
    if (!url || !url.startsWith('data:')) {
      return url;
    }

    const match = /^data:(image\/(?:webp|jpeg|jpg|png));base64,([A-Za-z0-9+/=]+)$/i.exec(url);
    if (!match) {
      throw new StoreError(
        'Format d’image non supporté. Utilisez WebP, JPEG ou PNG (5 Mo max).',
        400
      );
    }

    const rawMime = match[1].toLowerCase();
    const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
    if (!ALLOWED_MIME_TYPES.includes(mimeType as (typeof ALLOWED_MIME_TYPES)[number])) {
      throw new StoreError(
        'Format d’image non supporté. Utilisez WebP, JPEG ou PNG (5 Mo max).',
        400
      );
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_MEDIA_BYTES) {
      throw new StoreError('L’image dépasse la taille maximale autorisée de 5 Mo.', 400);
    }

    const ext = mimeType === 'image/webp' ? 'webp' : mimeType === 'image/png' ? 'png' : 'jpg';
    const objectPath = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    let uploadRes = await client.storage.from(MEDIA_BUCKET).upload(objectPath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

    if (uploadRes.error && /not found/i.test(uploadRes.error.message || '')) {
      await ensureMediaBucket();
      uploadRes = await client.storage.from(MEDIA_BUCKET).upload(objectPath, buffer, {
        contentType: mimeType,
        upsert: false,
      });
    }

    if (uploadRes.error) {
      throw new StoreError('Échec du téléversement de l’image vers le stockage Supabase.', 500);
    }

    const { data: pub } = client.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath);
    return pub.publicUrl;
  }

  async function processConfigMedia(cfg: SiteConfig): Promise<SiteConfig> {
    const clean = sanitizePublicConfig(cfg);
    clean.logoUrl = await uploadMediaIfDataUrl(clean.logoUrl, 'branding');
    clean.heroImageUrl = await uploadMediaIfDataUrl(clean.heroImageUrl, 'branding');
    clean.aboutImageUrl = await uploadMediaIfDataUrl(clean.aboutImageUrl, 'branding');
    if (clean.stylistPhotoUrl) {
      clean.stylistPhotoUrl = await uploadMediaIfDataUrl(clean.stylistPhotoUrl, 'branding');
    }
    clean.collectionsOverview = await Promise.all(
      clean.collectionsOverview.map(async (col) => ({
        ...col,
        imageUrl: await uploadMediaIfDataUrl(col.imageUrl, 'collections'),
      }))
    );
    return clean;
  }

  async function getValidCategoryIdSet(): Promise<Set<string>> {
    const { data, error } = await client.from('categories').select('id');
    if (error) throwSafeDbError('categories', error);
    return new Set((data || []).map((r) => String(r.id)));
  }

  async function seedInitialDemoIfEmpty(): Promise<void> {
    const { data: existingCfg, error: cfgErr } = await client
      .from('site_configs')
      .select('id')
      .eq('id', SITE_CONFIG_ID)
      .maybeSingle();
    if (cfgErr) throwSafeDbError('seed check', cfgErr);
    if (existingCfg) return;

    const cleanCfg = sanitizePublicConfig(INITIAL_DEMO_DATA.config);
    await client.from('site_configs').upsert(
      {
        id: cleanCfg.id || SITE_CONFIG_ID,
        data: cleanCfg,
        updated_at: cleanCfg.updatedAt || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    await client
      .from('categories')
      .upsert(INITIAL_DEMO_DATA.categories.map(toCategoryRow), { onConflict: 'id' });

    const validCatIds = new Set(INITIAL_DEMO_DATA.categories.map((c) => c.id));
    await client
      .from('services')
      .upsert(INITIAL_DEMO_DATA.services.map(toServiceRow), { onConflict: 'id' });
    await client.from('products').upsert(
      INITIAL_DEMO_DATA.products.map((p) => toProductRow(p, validCatIds)),
      { onConflict: 'id' }
    );
    await client.from('portfolio_projects').upsert(
      INITIAL_DEMO_DATA.projects.map((p) => toProjectRow(p, validCatIds)),
      { onConflict: 'id' }
    );
  }

  async function getConfigInternal(): Promise<SiteConfig> {
    const { data, error } = await client
      .from('site_configs')
      .select('data')
      .eq('id', SITE_CONFIG_ID)
      .maybeSingle();
    if (error) throwSafeDbError('site_configs', error);
    if (!data?.data) {
      return sanitizePublicConfig(INITIAL_DEMO_DATA.config);
    }
    return sanitizePublicConfig(data.data as SiteConfig);
  }

  async function getCategoriesInternal(): Promise<CategoryItem[]> {
    const { data, error } = await client.from('categories').select('*').order('id');
    if (error) throwSafeDbError('categories', error);
    return (data || []).map((r) => mapCategoryRow(r as Record<string, unknown>));
  }

  async function getServicesInternal(): Promise<ServiceItem[]> {
    const { data, error } = await client.from('services').select('*').order('number');
    if (error) throwSafeDbError('services', error);
    return (data || []).map((r) => mapServiceRow(r as Record<string, unknown>));
  }

  async function getProductsInternal(publishedOnly = false): Promise<ProductItem[]> {
    let query = client.from('products').select('*').order('id');
    if (publishedOnly) {
      query = query.eq('published', true);
    }
    const { data, error } = await query;
    if (error) throwSafeDbError('products', error);
    return (data || []).map((r) => mapProductRow(r as Record<string, unknown>));
  }

  async function getProjectsInternal(publishedOnly = false): Promise<PortfolioProject[]> {
    let query = client.from('portfolio_projects').select('*').order('id');
    if (publishedOnly) {
      query = query.eq('published', true);
    }
    const { data, error } = await query;
    if (error) throwSafeDbError('portfolio_projects', error);
    return (data || []).map((r) => mapProjectRow(r as Record<string, unknown>));
  }

  async function getTestimonialsInternal(publishedOnly = false): Promise<TestimonialItem[]> {
    let query = client.from('testimonials').select('*').order('id');
    if (publishedOnly) {
      query = query.eq('published', true);
    }
    const { data, error } = await query;
    if (error) throwSafeDbError('testimonials', error);
    return (data || []).map((r) => mapTestimonialRow(r as Record<string, unknown>));
  }

  return {
    mode: 'supabase',

    async init(): Promise<void> {
      try {
        await seedInitialDemoIfEmpty();
      } catch {
        // Ne pas bloquer le démarrage HTTP si Supabase est temporairement injoignable
      }
    },

    async getAdminCredentialHash(): Promise<string | null> {
      const { data, error } = await client
        .from('server_admin_credentials')
        .select('value')
        .eq('id', ADMIN_HASH_KEY)
        .maybeSingle();
      if (error) {
        return null;
      }
      return typeof data?.value === 'string' && data.value.length > 0 ? data.value : null;
    },

    async setAdminCredentialHash(hash: string): Promise<void> {
      const { error } = await client.from('server_admin_credentials').upsert(
        {
          id: ADMIN_HASH_KEY,
          value: hash,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (error) {
        throw new StoreError(
          'Impossible d’enregistrer le mot de passe administrateur (vérifiez que supabase/schema.sql est exécuté ou définissez ADMIN_PASSCODE).',
          500
        );
      }
    },

    async getPublicData(): Promise<PublicStudioData> {
      const [config, categories, services, products, projects, testimonials] = await Promise.all([
        getConfigInternal(),
        getCategoriesInternal(),
        getServicesInternal(),
        getProductsInternal(true),
        getProjectsInternal(true),
        getTestimonialsInternal(true),
      ]);
      return { config, categories, services, products, projects, testimonials };
    },

    async getAdminData(): Promise<AdminStudioData> {
      const [
        config,
        categories,
        services,
        products,
        projects,
        testimonials,
        ordersRes,
        customOrdersRes,
        appointmentsRes,
        messagesRes,
      ] = await Promise.all([
        getConfigInternal(),
        getCategoriesInternal(),
        getServicesInternal(),
        getProductsInternal(false),
        getProjectsInternal(false),
        getTestimonialsInternal(false),
        client.from('orders').select('*').order('created_at', { ascending: false }),
        client.from('custom_orders').select('*').order('created_at', { ascending: false }),
        client.from('appointments').select('*').order('created_at', { ascending: false }),
        client.from('contact_messages').select('*').order('created_at', { ascending: false }),
      ]);

      if (ordersRes.error) throwSafeDbError('orders', ordersRes.error);
      if (customOrdersRes.error) throwSafeDbError('custom_orders', customOrdersRes.error);
      if (appointmentsRes.error) throwSafeDbError('appointments', appointmentsRes.error);
      if (messagesRes.error) throwSafeDbError('contact_messages', messagesRes.error);

      return {
        config,
        categories,
        services,
        products,
        projects,
        testimonials,
        orders: (ordersRes.data || []).map((r) => mapOrderRow(r as Record<string, unknown>)),
        customOrders: (customOrdersRes.data || []).map((r) =>
          mapCustomOrderRow(r as Record<string, unknown>)
        ),
        appointments: (appointmentsRes.data || []).map((r) =>
          mapAppointmentRow(r as Record<string, unknown>)
        ),
        messages: (messagesRes.data || []).map((r) => mapMessageRow(r as Record<string, unknown>)),
      };
    },

    async getConfig(): Promise<SiteConfig> {
      return getConfigInternal();
    },

    async updateConfig(config: SiteConfig): Promise<SiteConfig> {
      const processed = await processConfigMedia(config);
      const { error } = await client.from('site_configs').upsert(
        {
          id: SITE_CONFIG_ID,
          data: processed,
          updated_at: processed.updatedAt || new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (error) throwSafeDbError('site_configs update', error);
      return processed;
    },

    async getCategories(): Promise<CategoryItem[]> {
      return getCategoriesInternal();
    },

    async createCategory(category: CategoryItem): Promise<CategoryItem> {
      const { data, error } = await client
        .from('categories')
        .insert(toCategoryRow(category))
        .select('*')
        .single();
      if (error) throwSafeDbError('categories insert', error);
      return mapCategoryRow(data as Record<string, unknown>);
    },

    async deleteCategory(id: string): Promise<boolean> {
      const { data, error } = await client
        .from('categories')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throwSafeDbError('categories delete', error);
      return Array.isArray(data) && data.length > 0;
    },

    async getServices(): Promise<ServiceItem[]> {
      return getServicesInternal();
    },

    async getServiceById(id: string): Promise<ServiceItem | null> {
      const { data, error } = await client.from('services').select('*').eq('id', id).maybeSingle();
      if (error) throwSafeDbError('services getById', error);
      return data ? mapServiceRow(data as Record<string, unknown>) : null;
    },

    async createService(service: ServiceItem): Promise<ServiceItem> {
      const withMedia: ServiceItem = {
        ...service,
        imageUrl: service.imageUrl
          ? await uploadMediaIfDataUrl(service.imageUrl, 'services')
          : service.imageUrl,
      };
      const { data, error } = await client
        .from('services')
        .insert(toServiceRow(withMedia))
        .select('*')
        .single();
      if (error) throwSafeDbError('services insert', error);
      return mapServiceRow(data as Record<string, unknown>);
    },

    async updateService(id: string, service: ServiceItem): Promise<ServiceItem | null> {
      const withMedia: ServiceItem = {
        ...service,
        imageUrl: service.imageUrl
          ? await uploadMediaIfDataUrl(service.imageUrl, 'services')
          : service.imageUrl,
      };
      const { data, error } = await client
        .from('services')
        .update(toServiceRow(withMedia))
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('services update', error);
      return data ? mapServiceRow(data as Record<string, unknown>) : null;
    },

    async deleteService(id: string): Promise<boolean> {
      const { data, error } = await client.from('services').delete().eq('id', id).select('id');
      if (error) throwSafeDbError('services delete', error);
      return Array.isArray(data) && data.length > 0;
    },

    async getProducts(opts?: { publishedOnly?: boolean }): Promise<ProductItem[]> {
      return getProductsInternal(Boolean(opts?.publishedOnly));
    },

    async getProductById(id: string): Promise<ProductItem | null> {
      const { data, error } = await client.from('products').select('*').eq('id', id).maybeSingle();
      if (error) throwSafeDbError('products getById', error);
      return data ? mapProductRow(data as Record<string, unknown>) : null;
    },

    async createProduct(product: ProductItem): Promise<ProductItem> {
      const [imageUrl, validCatIds] = await Promise.all([
        uploadMediaIfDataUrl(product.imageUrl, 'products'),
        getValidCategoryIdSet(),
      ]);
      const withMedia: ProductItem = { ...product, imageUrl };
      const { data, error } = await client
        .from('products')
        .insert(toProductRow(withMedia, validCatIds))
        .select('*')
        .single();
      if (error) throwSafeDbError('products insert', error);
      return mapProductRow(data as Record<string, unknown>);
    },

    async updateProduct(id: string, product: ProductItem): Promise<ProductItem | null> {
      const [imageUrl, validCatIds] = await Promise.all([
        uploadMediaIfDataUrl(product.imageUrl, 'products'),
        getValidCategoryIdSet(),
      ]);
      const withMedia: ProductItem = { ...product, imageUrl };
      const { data, error } = await client
        .from('products')
        .update(toProductRow(withMedia, validCatIds))
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('products update', error);
      return data ? mapProductRow(data as Record<string, unknown>) : null;
    },

    async deleteProduct(id: string): Promise<boolean> {
      const { data, error } = await client.from('products').delete().eq('id', id).select('id');
      if (error) throwSafeDbError('products delete', error);
      return Array.isArray(data) && data.length > 0;
    },

    async getProjects(opts?: { publishedOnly?: boolean }): Promise<PortfolioProject[]> {
      return getProjectsInternal(Boolean(opts?.publishedOnly));
    },

    async getProjectById(id: string): Promise<PortfolioProject | null> {
      const { data, error } = await client
        .from('portfolio_projects')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throwSafeDbError('portfolio_projects getById', error);
      return data ? mapProjectRow(data as Record<string, unknown>) : null;
    },

    async createProject(project: PortfolioProject): Promise<PortfolioProject> {
      const [imageUrl, validCatIds] = await Promise.all([
        uploadMediaIfDataUrl(project.imageUrl, 'gallery'),
        getValidCategoryIdSet(),
      ]);
      const withMedia: PortfolioProject = { ...project, imageUrl };
      const { data, error } = await client
        .from('portfolio_projects')
        .insert(toProjectRow(withMedia, validCatIds))
        .select('*')
        .single();
      if (error) throwSafeDbError('portfolio_projects insert', error);
      return mapProjectRow(data as Record<string, unknown>);
    },

    async updateProject(id: string, project: PortfolioProject): Promise<PortfolioProject | null> {
      const [imageUrl, validCatIds] = await Promise.all([
        uploadMediaIfDataUrl(project.imageUrl, 'gallery'),
        getValidCategoryIdSet(),
      ]);
      const withMedia: PortfolioProject = { ...project, imageUrl };
      const { data, error } = await client
        .from('portfolio_projects')
        .update(toProjectRow(withMedia, validCatIds))
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('portfolio_projects update', error);
      return data ? mapProjectRow(data as Record<string, unknown>) : null;
    },

    async deleteProject(id: string): Promise<boolean> {
      const { data, error } = await client
        .from('portfolio_projects')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throwSafeDbError('portfolio_projects delete', error);
      return Array.isArray(data) && data.length > 0;
    },

    async getTestimonials(opts?: { publishedOnly?: boolean }): Promise<TestimonialItem[]> {
      return getTestimonialsInternal(Boolean(opts?.publishedOnly));
    },

    async getTestimonialById(id: string): Promise<TestimonialItem | null> {
      const { data, error } = await client
        .from('testimonials')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throwSafeDbError('testimonials getById', error);
      return data ? mapTestimonialRow(data as Record<string, unknown>) : null;
    },

    async createTestimonial(testimonial: TestimonialItem): Promise<TestimonialItem> {
      const { data, error } = await client
        .from('testimonials')
        .insert(toTestimonialRow(testimonial))
        .select('*')
        .single();
      if (error) throwSafeDbError('testimonials insert', error);
      return mapTestimonialRow(data as Record<string, unknown>);
    },

    async updateTestimonial(
      id: string,
      testimonial: TestimonialItem
    ): Promise<TestimonialItem | null> {
      const { data, error } = await client
        .from('testimonials')
        .update(toTestimonialRow(testimonial))
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('testimonials update', error);
      return data ? mapTestimonialRow(data as Record<string, unknown>) : null;
    },

    async deleteTestimonial(id: string): Promise<boolean> {
      const { data, error } = await client
        .from('testimonials')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throwSafeDbError('testimonials delete', error);
      return Array.isArray(data) && data.length > 0;
    },

    async createOrder(
      input: Omit<OrderRequest, 'id' | 'orderNumber' | 'createdAt' | 'status'>
    ): Promise<OrderRequest> {
      const { count } = await client.from('orders').select('id', { count: 'exact', head: true });
      const baseNum = (count || 0) + 101;
      const orderNumber = `BC-CMD-${String(baseNum).padStart(4, '0')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const payload = {
        id: crypto.randomUUID(),
        order_number: orderNumber,
        status: 'nouvelle' as OrderStatus,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        customer_email: input.customerEmail || null,
        delivery_address: input.deliveryAddress || null,
        notes: input.notes || null,
        items: input.items,
        total_amount: input.totalAmount,
        total_label: input.totalLabel || null,
        currency: input.currency,
        source: input.source,
      };
      const { data, error } = await client.from('orders').insert(payload).select('*').single();
      if (error) throwSafeDbError('orders insert', error);
      return mapOrderRow(data as Record<string, unknown>);
    },

    async updateOrderStatus(id: string, status: OrderStatus): Promise<OrderRequest | null> {
      const { data, error } = await client
        .from('orders')
        .update({ status })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('orders updateStatus', error);
      return data ? mapOrderRow(data as Record<string, unknown>) : null;
    },

    async createCustomOrder(
      input: Omit<CustomCreationRequest, 'id' | 'referenceNumber' | 'createdAt' | 'status'>
    ): Promise<CustomCreationRequest> {
      const uploadedRef = input.referenceImageUrl
        ? await uploadMediaIfDataUrl(input.referenceImageUrl, 'custom-orders')
        : undefined;
      const { count } = await client
        .from('custom_orders')
        .select('id', { count: 'exact', head: true });
      const baseNum = (count || 0) + 101;
      const referenceNumber = `BC-SUR-${String(baseNum).padStart(4, '0')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      const payload = {
        id: crypto.randomUUID(),
        reference_number: referenceNumber,
        status: 'nouvelle' as OrderStatus,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        garment_category: input.garmentCategory,
        event_type: input.eventType,
        measurements: input.measurements || null,
        description: input.description,
        desired_date: input.desiredDate || null,
        reference_image_url: uploadedRef || null,
      };
      const { data, error } = await client
        .from('custom_orders')
        .insert(payload)
        .select('*')
        .single();
      if (error) throwSafeDbError('custom_orders insert', error);
      return mapCustomOrderRow(data as Record<string, unknown>);
    },

    async updateCustomOrderStatus(
      id: string,
      status: OrderStatus
    ): Promise<CustomCreationRequest | null> {
      const { data, error } = await client
        .from('custom_orders')
        .update({ status })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('custom_orders updateStatus', error);
      return data ? mapCustomOrderRow(data as Record<string, unknown>) : null;
    },

    async createAppointment(
      input: Omit<AppointmentRequest, 'id' | 'referenceNumber' | 'createdAt' | 'status'>
    ): Promise<AppointmentRequest> {
      const { count } = await client
        .from('appointments')
        .select('id', { count: 'exact', head: true });
      const baseNum = (count || 0) + 101;
      const referenceNumber = `BC-RDV-${String(baseNum).padStart(4, '0')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const payload = {
        id: crypto.randomUUID(),
        reference_number: referenceNumber,
        status: 'en_attente' as AppointmentRequest['status'],
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        preferred_date: input.preferredDate,
        service_type: input.serviceType,
        notes: input.notes || null,
      };
      const { data, error } = await client
        .from('appointments')
        .insert(payload)
        .select('*')
        .single();
      if (error) throwSafeDbError('appointments insert', error);
      return mapAppointmentRow(data as Record<string, unknown>);
    },

    async updateAppointmentStatus(
      id: string,
      status: AppointmentRequest['status']
    ): Promise<AppointmentRequest | null> {
      const { data, error } = await client
        .from('appointments')
        .update({ status })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('appointments updateStatus', error);
      return data ? mapAppointmentRow(data as Record<string, unknown>) : null;
    },

    async createMessage(
      input: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>
    ): Promise<ContactMessage> {
      const payload = {
        id: crypto.randomUUID(),
        name: input.name,
        email: input.email,
        phone: input.phone || '',
        subject: input.subject,
        message: input.message,
        status: 'nouveau' as ContactMessage['status'],
      };
      const { data, error } = await client
        .from('contact_messages')
        .insert(payload)
        .select('*')
        .single();
      if (error) throwSafeDbError('contact_messages insert', error);
      return mapMessageRow(data as Record<string, unknown>);
    },

    async updateMessageStatus(
      id: string,
      status: ContactMessage['status']
    ): Promise<ContactMessage | null> {
      const { data, error } = await client
        .from('contact_messages')
        .update({ status })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throwSafeDbError('contact_messages updateStatus', error);
      return data ? mapMessageRow(data as Record<string, unknown>) : null;
    },

    async resetDemoData(): Promise<AdminStudioData> {
      const cleanCfg = sanitizePublicConfig(INITIAL_DEMO_DATA.config);
      await client.from('site_configs').upsert(
        {
          id: SITE_CONFIG_ID,
          data: cleanCfg,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      await client
        .from('categories')
        .upsert(INITIAL_DEMO_DATA.categories.map(toCategoryRow), { onConflict: 'id' });
      const validCatIds = new Set(INITIAL_DEMO_DATA.categories.map((c) => c.id));
      await client
        .from('services')
        .upsert(INITIAL_DEMO_DATA.services.map(toServiceRow), { onConflict: 'id' });
      await client.from('products').upsert(
        INITIAL_DEMO_DATA.products.map((p) => toProductRow(p, validCatIds)),
        { onConflict: 'id' }
      );
      await client.from('portfolio_projects').upsert(
        INITIAL_DEMO_DATA.projects.map((p) => toProjectRow(p, validCatIds)),
        { onConflict: 'id' }
      );

      return this.getAdminData();
    },

    async importLocalToSupabase(): Promise<ImportLocalSummary> {
      const { data: lockRow, error: lockErr } = await client
        .from('server_admin_credentials')
        .select('value')
        .eq('id', LOCAL_IMPORT_KEY)
        .maybeSingle();

      if (lockErr) {
        throw new StoreError(
          'Table server_admin_credentials introuvable. Exécutez d’abord le script supabase/schema.sql.',
          500
        );
      }

      if (lockRow?.value) {
        throw new StoreError(
          'L’importation depuis le fichier local vers Supabase a déjà été effectuée.',
          409
        );
      }

      const local = readLocalStoreFile(options.localStorePath);
      if (!local) {
        throw new StoreError('Aucun fichier local data/studio-store.json valide trouvé.', 404);
      }

      // 1. Site config (images migrées vers bob-couture-media, sans aucun secret/hash)
      const processedConfig = await processConfigMedia(local.config);
      const { error: cfgErr } = await client.from('site_configs').upsert(
        {
          id: SITE_CONFIG_ID,
          data: processedConfig,
          updated_at: processedConfig.updatedAt || new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (cfgErr) throwSafeDbError('import site_configs', cfgErr);

      // 2. Categories
      if (local.categories.length > 0) {
        const { error } = await client
          .from('categories')
          .upsert(local.categories.map(toCategoryRow), { onConflict: 'id' });
        if (error) throwSafeDbError('import categories', error);
      }
      const validCatIds = await getValidCategoryIdSet();

      // 3. Services
      const preparedServices = await Promise.all(
        local.services.map(async (s) => ({
          ...s,
          imageUrl: s.imageUrl ? await uploadMediaIfDataUrl(s.imageUrl, 'services') : s.imageUrl,
        }))
      );
      if (preparedServices.length > 0) {
        const { error } = await client
          .from('services')
          .upsert(preparedServices.map(toServiceRow), { onConflict: 'id' });
        if (error) throwSafeDbError('import services', error);
      }

      // 4. Products
      const preparedProducts = await Promise.all(
        local.products.map(async (p) => ({
          ...p,
          imageUrl: await uploadMediaIfDataUrl(p.imageUrl, 'products'),
        }))
      );
      if (preparedProducts.length > 0) {
        const { error } = await client.from('products').upsert(
          preparedProducts.map((p) => toProductRow(p, validCatIds)),
          { onConflict: 'id' }
        );
        if (error) throwSafeDbError('import products', error);
      }

      // 5. Portfolio projects
      const preparedProjects = await Promise.all(
        local.projects.map(async (p) => ({
          ...p,
          imageUrl: await uploadMediaIfDataUrl(p.imageUrl, 'gallery'),
        }))
      );
      if (preparedProjects.length > 0) {
        const { error } = await client.from('portfolio_projects').upsert(
          preparedProjects.map((p) => toProjectRow(p, validCatIds)),
          { onConflict: 'id' }
        );
        if (error) throwSafeDbError('import portfolio_projects', error);
      }

      // 6. Testimonials
      if (local.testimonials.length > 0) {
        const { error } = await client
          .from('testimonials')
          .upsert(local.testimonials.map(toTestimonialRow), { onConflict: 'id' });
        if (error) throwSafeDbError('import testimonials', error);
      }

      // 7. Orders (vérification sans doublon par order_number)
      let importedOrders = 0;
      let skippedOrders = 0;
      if (local.orders.length > 0) {
        const { data: existingOrders } = await client.from('orders').select('order_number');
        const existingNumbers = new Set(
          (existingOrders || []).map((r) => String(r.order_number))
        );
        for (const o of local.orders) {
          if (existingNumbers.has(o.orderNumber)) continue;
          const payload = {
            id: toValidUuid(o.id),
            order_number: o.orderNumber,
            created_at: o.createdAt,
            status: o.status,
            customer_name: o.customerName,
            customer_phone: o.customerPhone,
            customer_email: o.customerEmail || null,
            delivery_address: o.deliveryAddress || null,
            notes: o.notes || null,
            items: o.items,
            total_amount: o.totalAmount,
            total_label: o.totalLabel || null,
            currency: o.currency,
            source: o.source,
          };
          const { error } = await client.from('orders').insert(payload);
          if (error) {
            skippedOrders += 1;
          } else {
            existingNumbers.add(o.orderNumber);
            importedOrders += 1;
          }
        }
      }

      // 8. Custom orders (sans doublon par reference_number)
      let importedCustomOrders = 0;
      if (local.customOrders.length > 0) {
        const { data: existingCustom } = await client
          .from('custom_orders')
          .select('reference_number');
        const existingRefs = new Set(
          (existingCustom || []).map((r) => String(r.reference_number))
        );
        for (const c of local.customOrders) {
          if (existingRefs.has(c.referenceNumber)) continue;
          const refUrl = c.referenceImageUrl
            ? await uploadMediaIfDataUrl(c.referenceImageUrl, 'custom-orders')
            : null;
          const { error } = await client.from('custom_orders').insert({
            id: toValidUuid(c.id),
            reference_number: c.referenceNumber,
            created_at: c.createdAt,
            status: c.status,
            customer_name: c.customerName,
            customer_phone: c.customerPhone,
            garment_category: c.garmentCategory,
            event_type: c.eventType,
            measurements: c.measurements || null,
            description: c.description,
            desired_date: c.desiredDate || null,
            reference_image_url: refUrl,
          });
          if (!error) {
            existingRefs.add(c.referenceNumber);
            importedCustomOrders += 1;
          }
        }
      }

      // 9. Appointments (sans doublon par reference_number)
      let importedAppointments = 0;
      if (local.appointments.length > 0) {
        const { data: existingAppts } = await client
          .from('appointments')
          .select('reference_number');
        const existingRefs = new Set(
          (existingAppts || []).map((r) => String(r.reference_number))
        );
        for (const a of local.appointments) {
          if (existingRefs.has(a.referenceNumber)) continue;
          const { error } = await client.from('appointments').insert({
            id: toValidUuid(a.id),
            reference_number: a.referenceNumber,
            created_at: a.createdAt,
            status: a.status,
            customer_name: a.customerName,
            customer_phone: a.customerPhone,
            preferred_date: a.preferredDate,
            service_type: a.serviceType,
            notes: a.notes || null,
          });
          if (!error) {
            existingRefs.add(a.referenceNumber);
            importedAppointments += 1;
          }
        }
      }

      // 10. Messages (sans doublon par UUID déterministe)
      let importedMessages = 0;
      if (local.messages.length > 0) {
        const { data: existingMsgs } = await client.from('contact_messages').select('id');
        const existingIds = new Set((existingMsgs || []).map((r) => String(r.id)));
        for (const m of local.messages) {
          const msgUuid = toValidUuid(m.id);
          if (existingIds.has(msgUuid)) continue;
          const { error } = await client.from('contact_messages').insert({
            id: msgUuid,
            created_at: m.createdAt,
            name: m.name,
            email: m.email,
            phone: m.phone || '',
            subject: m.subject,
            message: m.message,
            status: m.status,
          });
          if (!error) {
            existingIds.add(msgUuid);
            importedMessages += 1;
          }
        }
      }

      // 11. Copier le hash admin local vers la table privée (si absent) + verrouiller l'import unique
      if (local.adminCredentialHash) {
        const existingHash = await this.getAdminCredentialHash();
        if (!existingHash) {
          await this.setAdminCredentialHash(local.adminCredentialHash);
        }
      }

      const { error: lockWriteErr } = await client.from('server_admin_credentials').upsert(
        {
          id: LOCAL_IMPORT_KEY,
          value: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (lockWriteErr) throwSafeDbError('import lock', lockWriteErr);

      return {
        imported: {
          config: true,
          categories: local.categories.length,
          services: preparedServices.length,
          products: preparedProducts.length,
          projects: preparedProjects.length,
          testimonials: local.testimonials.length,
          orders: importedOrders,
          customOrders: importedCustomOrders,
          appointments: importedAppointments,
          messages: importedMessages,
        },
        ...(skippedOrders > 0 ? { skippedOrders } : {}),
      };
    },
  };
}

export const REQUIRED_SUPABASE_TABLES = [
  'site_configs',
  'categories',
  'services',
  'products',
  'portfolio_projects',
  'testimonials',
  'orders',
  'custom_orders',
  'appointments',
  'contact_messages',
  'server_admin_credentials',
] as const;

export interface SupabaseSchemaStatus {
  ready: boolean;
  missingTables: string[];
  error?: string;
}

export async function probeSupabaseSchema(
  url: string,
  serviceRoleKey: string
): Promise<SupabaseSchemaStatus> {
  try {
    const client = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    const checks = await Promise.all(
      REQUIRED_SUPABASE_TABLES.map(async (table) => {
        const { error, status } = await client.from(table).select('id').limit(1);
        if (!error && status !== 404) return { table, missing: false as const, error: null };
        const code = error?.code || '';
        const msg = error?.message || '';
        const isMissingTable =
          status === 404 ||
          code === '42P01' ||
          code === 'PGRST205' ||
          /could not find the table|relation .* does not exist/i.test(msg);
        return { table, missing: isMissingTable, error: isMissingTable ? null : error };
      })
    );

    const missingTables = checks.filter((c) => c.missing).map((c) => c.table);
    const otherErr = checks.find((c) => c.error)?.error;
    if (missingTables.length > 0) {
      return { ready: false, missingTables };
    }
    if (otherErr) {
      return {
        ready: false,
        missingTables: [],
        error: otherErr.code || 'SUPABASE_ERROR',
      };
    }
    return { ready: true, missingTables: [] };
  } catch {
    return { ready: false, missingTables: [], error: 'NETWORK_ERROR' };
  }
}
