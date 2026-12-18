import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_DEMO_DATA } from '../config/siteConfig.ts';
import type {
  AdminStudioData,
  AppointmentRequest,
  AuthStatusResponse,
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
} from '../types/index.ts';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let supabaseClient: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!supabaseClient && SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  if (!supabaseClient) {
    throw new Error('Supabase non configuré.');
  }
  return supabaseClient;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    throw new ApiError(payload?.error || `Erreur serveur (${res.status})`, res.status);
  }
  return payload as T;
}

function mapSupabaseService(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id || ''),
    number: String(row.number || ''),
    title: String(row.title || ''),
    category: String(row.category || ''),
    summary: String(row.summary || ''),
    description: String(row.description || ''),
    deliverables: Array.isArray(row.deliverables) ? (row.deliverables as string[]) : [],
    priceLabel: typeof row.price_label === 'string' ? row.price_label : (row.priceLabel as string | undefined),
    duration: typeof row.duration === 'string' ? row.duration : undefined,
    imageUrl: typeof row.image_url === 'string' ? row.image_url : (row.imageUrl as string | undefined),
    featured: Boolean(row.featured),
  };
}

function mapSupabaseProduct(row: Record<string, unknown>): ProductItem {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    sku: String(row.sku || ''),
    name: String(row.name || ''),
    collection: (row.collection as ProductItem['collection']) || 'femme',
    categoryId: String(row.category_id ?? row.categoryId ?? ''),
    categoryName: String(row.category_name ?? row.categoryName ?? ''),
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    promoPrice:
      row.promo_price !== null && row.promo_price !== undefined
        ? Number(row.promo_price)
        : row.promoPrice !== null && row.promoPrice !== undefined
          ? Number(row.promoPrice)
          : null,
    currency: String(row.currency || 'FCFA'),
    availability: (row.availability as ProductItem['availability']) || 'sur_commande',
    stock: Number(row.stock || 0),
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : [],
    colors: Array.isArray(row.colors) ? (row.colors as string[]) : [],
    fabrics: Array.isArray(row.fabrics) ? (row.fabrics as string[]) : [],
    customizable: row.customizable !== false,
    published: row.published !== false,
    shortDescription: String(row.short_description ?? row.shortDescription ?? ''),
    description: String(row.description || ''),
    imageUrl: String(row.image_url ?? row.imageUrl ?? ''),
    featured: Boolean(row.featured),
  };
}

function mapSupabaseProject(row: Record<string, unknown>): PortfolioProject {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    collection: (row.collection as PortfolioProject['collection']) || 'special',
    mediaType: (row.media_type ?? row.mediaType ?? 'Création') as PortfolioProject['mediaType'],
    categoryId: String(row.category_id ?? row.categoryId ?? ''),
    categoryName: String(row.category_name ?? row.categoryName ?? ''),
    caption: String(row.caption || ''),
    fabricsUsed: String(row.fabrics_used ?? row.fabricsUsed ?? ''),
    completionDate: String(row.completion_date ?? row.completionDate ?? ''),
    summary: String(row.summary || ''),
    details: String(row.details || ''),
    imageUrl: String(row.image_url ?? row.imageUrl ?? ''),
    isDemoVisual: Boolean(row.is_demo_visual ?? row.isDemoVisual),
    published: row.published !== false,
    featured: Boolean(row.featured),
  };
}

function mapSupabaseTestimonial(row: Record<string, unknown>): TestimonialItem {
  return {
    id: String(row.id || ''),
    authorName: String(row.author_name ?? row.authorName ?? ''),
    authorRole: String(row.author_role ?? row.authorRole ?? ''),
    occasion: typeof row.occasion === 'string' ? row.occasion : '',
    quote: String(row.quote || ''),
    published: row.published !== false,
  };
}

export const databaseService = {
  getBackendMode(): 'local-express' | 'supabase' {
    return isSupabaseConfigured ? 'supabase' : 'local-express';
  },

  async getPublicData(): Promise<PublicStudioData> {
    if (isSupabaseConfigured) {
      try {
        const sb = getSupabase();
        const [cfgRes, catRes, srvRes, prodRes, projRes, testRes] = await Promise.all([
          sb.from('site_configs').select('data').limit(1).maybeSingle(),
          sb.from('categories').select('*'),
          sb.from('services').select('*').order('number'),
          sb.from('products').select('*').eq('published', true),
          sb.from('portfolio_projects').select('*').eq('published', true),
          sb.from('testimonials').select('*').eq('published', true),
        ]);
        if (cfgRes.data?.data) {
          return {
            config: cfgRes.data.data as SiteConfig,
            categories: (catRes.data as CategoryItem[]) || INITIAL_DEMO_DATA.categories,
            services: Array.isArray(srvRes.data)
              ? srvRes.data.map((r) => mapSupabaseService(r as Record<string, unknown>))
              : INITIAL_DEMO_DATA.services,
            products: Array.isArray(prodRes.data)
              ? prodRes.data.map((r) => mapSupabaseProduct(r as Record<string, unknown>))
              : INITIAL_DEMO_DATA.products,
            projects: Array.isArray(projRes.data)
              ? projRes.data.map((r) => mapSupabaseProject(r as Record<string, unknown>))
              : INITIAL_DEMO_DATA.projects,
            testimonials: Array.isArray(testRes.data)
              ? testRes.data.map((r) => mapSupabaseTestimonial(r as Record<string, unknown>))
              : [],
          };
        }
      } catch {
        // Fallback transparent vers l'API Express locale
      }
    }
    return apiRequest<PublicStudioData>('/api/public-data');
  },

  async createOrderRequest(input: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    deliveryAddress?: string;
    notes?: string;
    items: {
      productId: string;
      productName: string;
      quantity: number;
      unitPrice: number;
      selectedSize?: string;
      selectedColor?: string;
    }[];
    currency: string;
    source: 'whatsapp' | 'devis' | 'boutique';
  }): Promise<{ orderNumber: string; createdAt: string }> {
    return apiRequest<{ orderNumber: string; createdAt: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async createCustomCreationRequest(input: {
    customerName: string;
    customerPhone: string;
    garmentCategory: string;
    eventType: string;
    measurements?: string;
    description: string;
    desiredDate?: string;
    referenceImageUrl?: string;
  }): Promise<{ referenceNumber: string; createdAt: string }> {
    return apiRequest<{ referenceNumber: string; createdAt: string }>('/api/custom-orders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async createAppointmentRequest(input: {
    customerName: string;
    customerPhone: string;
    preferredDate: string;
    serviceType: string;
    notes?: string;
  }): Promise<{ referenceNumber: string; createdAt: string }> {
    return apiRequest<{ referenceNumber: string; createdAt: string }>('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async submitContactMessage(input: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }): Promise<{ id: string; createdAt: string }> {
    return apiRequest<{ id: string; createdAt: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getAuthStatus(token?: string | null): Promise<AuthStatusResponse> {
    return apiRequest<AuthStatusResponse>('/api/auth/status', {}, token);
  },

  async setupAdminPasscode(passcode: string): Promise<{ token: string }> {
    return apiRequest<{ token: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  async loginAdmin(passcode: string): Promise<{ token: string }> {
    return apiRequest<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  async logoutAdmin(token: string | null): Promise<void> {
    if (!token) return;
    await apiRequest('/api/auth/logout', { method: 'POST' }, token);
  },

  async getAdminData(token: string): Promise<AdminStudioData> {
    return apiRequest<AdminStudioData>('/api/admin/data', {}, token);
  },

  async updateSiteConfig(token: string, config: SiteConfig): Promise<SiteConfig> {
    return apiRequest<SiteConfig>(
      '/api/admin/config',
      { method: 'PUT', body: JSON.stringify(config) },
      token
    );
  },

  async saveProduct(
    token: string,
    product: Omit<ProductItem, 'id'> & { id?: string }
  ): Promise<ProductItem> {
    if (product.id) {
      return apiRequest<ProductItem>(
        `/api/admin/products/${encodeURIComponent(product.id)}`,
        { method: 'PUT', body: JSON.stringify(product) },
        token
      );
    }
    return apiRequest<ProductItem>(
      '/api/admin/products',
      { method: 'POST', body: JSON.stringify(product) },
      token
    );
  },

  async deleteProduct(token: string, id: string): Promise<void> {
    await apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
  },

  async saveProject(
    token: string,
    project: Omit<PortfolioProject, 'id'> & { id?: string }
  ): Promise<PortfolioProject> {
    if (project.id) {
      return apiRequest<PortfolioProject>(
        `/api/admin/projects/${encodeURIComponent(project.id)}`,
        { method: 'PUT', body: JSON.stringify(project) },
        token
      );
    }
    return apiRequest<PortfolioProject>(
      '/api/admin/projects',
      { method: 'POST', body: JSON.stringify(project) },
      token
    );
  },

  async deleteProject(token: string, id: string): Promise<void> {
    await apiRequest(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
  },

  async saveService(
    token: string,
    service: Omit<ServiceItem, 'id'> & { id?: string }
  ): Promise<ServiceItem> {
    if (service.id) {
      return apiRequest<ServiceItem>(
        `/api/admin/services/${encodeURIComponent(service.id)}`,
        { method: 'PUT', body: JSON.stringify(service) },
        token
      );
    }
    return apiRequest<ServiceItem>(
      '/api/admin/services',
      { method: 'POST', body: JSON.stringify(service) },
      token
    );
  },

  async deleteService(token: string, id: string): Promise<void> {
    await apiRequest(`/api/admin/services/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
  },

  async createCategory(token: string, category: Omit<CategoryItem, 'id'>): Promise<CategoryItem> {
    return apiRequest<CategoryItem>(
      '/api/admin/categories',
      { method: 'POST', body: JSON.stringify(category) },
      token
    );
  },

  async deleteCategory(token: string, id: string): Promise<void> {
    await apiRequest(`/api/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
  },

  async saveTestimonial(
    token: string,
    testimonial: Omit<TestimonialItem, 'id'> & { id?: string }
  ): Promise<TestimonialItem> {
    if (testimonial.id) {
      return apiRequest<TestimonialItem>(
        `/api/admin/testimonials/${encodeURIComponent(testimonial.id)}`,
        { method: 'PUT', body: JSON.stringify(testimonial) },
        token
      );
    }
    return apiRequest<TestimonialItem>(
      '/api/admin/testimonials',
      { method: 'POST', body: JSON.stringify(testimonial) },
      token
    );
  },

  async deleteTestimonial(token: string, id: string): Promise<void> {
    await apiRequest(
      `/api/admin/testimonials/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  async updateOrderStatus(token: string, id: string, status: OrderStatus): Promise<OrderRequest> {
    return apiRequest<OrderRequest>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    );
  },

  async updateCustomOrderStatus(
    token: string,
    id: string,
    status: OrderStatus
  ): Promise<CustomCreationRequest> {
    return apiRequest<CustomCreationRequest>(
      `/api/admin/custom-orders/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    );
  },

  async updateAppointmentStatus(
    token: string,
    id: string,
    status: AppointmentRequest['status']
  ): Promise<AppointmentRequest> {
    return apiRequest<AppointmentRequest>(
      `/api/admin/appointments/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    );
  },

  async updateMessageStatus(
    token: string,
    id: string,
    status: ContactMessage['status']
  ): Promise<ContactMessage> {
    return apiRequest<ContactMessage>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    );
  },

  async resetDemoData(token: string): Promise<AdminStudioData> {
    return apiRequest<AdminStudioData>('/api/admin/reset-demo', { method: 'POST' }, token);
  },
};
