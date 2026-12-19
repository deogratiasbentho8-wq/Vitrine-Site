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

export const databaseService = {
  async getPublicData(): Promise<PublicStudioData> {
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
  }): Promise<{ orderNumber: string; createdAt: string; totalAmount?: number; totalLabel?: string }> {
    return apiRequest<{
      orderNumber: string;
      createdAt: string;
      totalAmount?: number;
      totalLabel?: string;
    }>('/api/orders', {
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

  async importLocalToSupabase(token: string): Promise<{
    imported: Record<string, unknown>;
    skippedOrders?: number;
  }> {
    return apiRequest<{ imported: Record<string, unknown>; skippedOrders?: number }>(
      '/api/admin/import-local-to-supabase',
      { method: 'POST' },
      token
    );
  },

  async getSupabaseSchemaSql(token: string): Promise<{ sql: string }> {
    return apiRequest<{ sql: string }>('/api/admin/supabase-schema', {}, token);
  },

  async checkSupabaseStatus(token: string): Promise<{
    backendMode: 'local-express' | 'supabase';
    supabaseConfigured: boolean;
    supabaseSchemaReady: boolean;
    supabaseMissingTables: string[];
  }> {
    return apiRequest<{
      backendMode: 'local-express' | 'supabase';
      supabaseConfigured: boolean;
      supabaseSchemaReady: boolean;
      supabaseMissingTables: string[];
    }>('/api/admin/check-supabase', { method: 'POST' }, token);
  },
};
