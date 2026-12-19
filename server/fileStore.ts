import crypto from 'crypto';
import fs from 'fs';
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
import { sanitizePublicConfig, type PersistedStore, type Store } from './store.ts';

export function createInitialStore(): PersistedStore {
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

export function readLocalStoreFile(storePath: string): PersistedStore | null {
  if (!fs.existsSync(storePath)) return null;
  try {
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = createInitialStore();
    return {
      ...base,
      ...parsed,
      config: parsed.config ? sanitizePublicConfig(parsed.config) : base.config,
      categories: Array.isArray(parsed.categories) ? parsed.categories : base.categories,
      services: Array.isArray(parsed.services) ? parsed.services : base.services,
      products: Array.isArray(parsed.products) ? parsed.products : base.products,
      projects: Array.isArray(parsed.projects) ? parsed.projects : base.projects,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : base.testimonials,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      customOrders: Array.isArray(parsed.customOrders) ? parsed.customOrders : [],
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
  } catch {
    return null;
  }
}

export function createFileStore(options: { dataDir: string; storePath: string }): Store {
  const { dataDir, storePath } = options;

  function ensureStore(): PersistedStore {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(storePath)) {
      const initial = createInitialStore();
      fs.writeFileSync(storePath, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    try {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedStore>;
      if (parsed.config?.id !== 'bob-couture') {
        const upgraded = createInitialStore();
        upgraded.adminCredentialHash =
          typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null;
        fs.writeFileSync(storePath, JSON.stringify(upgraded, null, 2), 'utf8');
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

      let needsPersist = false;
      if (
        mergedStore.config.heroImageUrl ===
        '/src/assets/images/bob_hero_editorial_1797612693241.jpg'
      ) {
        mergedStore.config = {
          ...mergedStore.config,
          heroImageUrl: INITIAL_DEMO_DATA.config.heroImageUrl,
          aboutImageUrl:
            mergedStore.config.aboutImageUrl ===
            '/src/assets/images/bob_atelier_textiles_1797612695107.jpg'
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
      if (
        mergedStore.config.theme?.surfaceColor?.toUpperCase() === '#FAF7F2' &&
        mergedStore.config.theme?.primaryColor?.toUpperCase() === '#0B0B0C'
      ) {
        mergedStore.config.theme = structuredClone(INITIAL_DEMO_DATA.config.theme);
        needsPersist = true;
      }
      if (!mergedStore.products.some((p) => p.id.startsWith('bob-cat-'))) {
        const addedCatalog = INITIAL_DEMO_DATA.products.filter((p) => p.id.startsWith('bob-cat-'));
        if (addedCatalog.length > 0) {
          mergedStore.products = [...addedCatalog, ...mergedStore.products];
          needsPersist = true;
        }
      }
      if (
        !mergedStore.config.contact?.email &&
        !mergedStore.config.contact?.phone &&
        !mergedStore.config.contact?.whatsapp
      ) {
        mergedStore.config.contact = {
          ...structuredClone(INITIAL_DEMO_DATA.config.contact),
          hours: mergedStore.config.contact?.hours || INITIAL_DEMO_DATA.config.contact.hours,
          socialLinks:
            mergedStore.config.contact?.socialLinks ||
            structuredClone(INITIAL_DEMO_DATA.config.contact.socialLinks),
        };
        needsPersist = true;
      }
      if (needsPersist) {
        fs.writeFileSync(storePath, JSON.stringify(mergedStore, null, 2), 'utf8');
      }
      return mergedStore;
    } catch {
      const fallback = createInitialStore();
      fs.writeFileSync(storePath, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
  }

  let data: PersistedStore = ensureStore();

  function persist(): void {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const tmpPath = `${storePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, storePath);
  }

  return {
    mode: 'local-express',

    async init(): Promise<void> {
      data = ensureStore();
    },

    async getAdminCredentialHash(): Promise<string | null> {
      return data.adminCredentialHash;
    },

    async setAdminCredentialHash(hash: string): Promise<void> {
      data.adminCredentialHash = hash;
      persist();
    },

    async getPublicData(): Promise<PublicStudioData> {
      return {
        config: sanitizePublicConfig(data.config),
        categories: data.categories,
        services: data.services,
        products: data.products.filter((p) => p.published !== false),
        projects: data.projects.filter((p) => p.published !== false),
        testimonials: data.testimonials.filter((t) => t.published !== false),
      };
    },

    async getAdminData(): Promise<AdminStudioData> {
      return {
        config: sanitizePublicConfig(data.config),
        categories: data.categories,
        services: data.services,
        products: data.products,
        projects: data.projects,
        testimonials: data.testimonials,
        orders: data.orders,
        customOrders: data.customOrders,
        appointments: data.appointments,
        messages: data.messages,
      };
    },

    async getConfig(): Promise<SiteConfig> {
      return sanitizePublicConfig(data.config);
    },

    async updateConfig(config: SiteConfig): Promise<SiteConfig> {
      const clean = sanitizePublicConfig(config);
      data.config = clean;
      persist();
      return clean;
    },

    async getCategories(): Promise<CategoryItem[]> {
      return data.categories;
    },

    async createCategory(category: CategoryItem): Promise<CategoryItem> {
      data.categories.push(category);
      persist();
      return category;
    },

    async deleteCategory(id: string): Promise<boolean> {
      const before = data.categories.length;
      data.categories = data.categories.filter((c) => c.id !== id);
      if (data.categories.length === before) return false;
      persist();
      return true;
    },

    async getServices(): Promise<ServiceItem[]> {
      return data.services;
    },

    async getServiceById(id: string): Promise<ServiceItem | null> {
      return data.services.find((s) => s.id === id) || null;
    },

    async createService(service: ServiceItem): Promise<ServiceItem> {
      data.services.push(service);
      persist();
      return service;
    },

    async updateService(id: string, service: ServiceItem): Promise<ServiceItem | null> {
      const idx = data.services.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      data.services[idx] = service;
      persist();
      return service;
    },

    async deleteService(id: string): Promise<boolean> {
      const before = data.services.length;
      data.services = data.services.filter((s) => s.id !== id);
      if (data.services.length === before) return false;
      persist();
      return true;
    },

    async getProducts(options?: { publishedOnly?: boolean }): Promise<ProductItem[]> {
      if (options?.publishedOnly) {
        return data.products.filter((p) => p.published !== false);
      }
      return data.products;
    },

    async getProductById(id: string): Promise<ProductItem | null> {
      return data.products.find((p) => p.id === id) || null;
    },

    async createProduct(product: ProductItem): Promise<ProductItem> {
      data.products.unshift(product);
      persist();
      return product;
    },

    async updateProduct(id: string, product: ProductItem): Promise<ProductItem | null> {
      const idx = data.products.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      data.products[idx] = product;
      persist();
      return product;
    },

    async deleteProduct(id: string): Promise<boolean> {
      const before = data.products.length;
      data.products = data.products.filter((p) => p.id !== id);
      if (data.products.length === before) return false;
      persist();
      return true;
    },

    async getProjects(options?: { publishedOnly?: boolean }): Promise<PortfolioProject[]> {
      if (options?.publishedOnly) {
        return data.projects.filter((p) => p.published !== false);
      }
      return data.projects;
    },

    async getProjectById(id: string): Promise<PortfolioProject | null> {
      return data.projects.find((p) => p.id === id) || null;
    },

    async createProject(project: PortfolioProject): Promise<PortfolioProject> {
      data.projects.unshift(project);
      persist();
      return project;
    },

    async updateProject(id: string, project: PortfolioProject): Promise<PortfolioProject | null> {
      const idx = data.projects.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      data.projects[idx] = project;
      persist();
      return project;
    },

    async deleteProject(id: string): Promise<boolean> {
      const before = data.projects.length;
      data.projects = data.projects.filter((p) => p.id !== id);
      if (data.projects.length === before) return false;
      persist();
      return true;
    },

    async getTestimonials(options?: { publishedOnly?: boolean }): Promise<TestimonialItem[]> {
      if (options?.publishedOnly) {
        return data.testimonials.filter((t) => t.published !== false);
      }
      return data.testimonials;
    },

    async getTestimonialById(id: string): Promise<TestimonialItem | null> {
      return data.testimonials.find((t) => t.id === id) || null;
    },

    async createTestimonial(testimonial: TestimonialItem): Promise<TestimonialItem> {
      data.testimonials.unshift(testimonial);
      persist();
      return testimonial;
    },

    async updateTestimonial(
      id: string,
      testimonial: TestimonialItem
    ): Promise<TestimonialItem | null> {
      const idx = data.testimonials.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      data.testimonials[idx] = testimonial;
      persist();
      return testimonial;
    },

    async deleteTestimonial(id: string): Promise<boolean> {
      const before = data.testimonials.length;
      data.testimonials = data.testimonials.filter((t) => t.id !== id);
      if (data.testimonials.length === before) return false;
      persist();
      return true;
    },

    async createOrder(
      input: Omit<OrderRequest, 'id' | 'orderNumber' | 'createdAt' | 'status'>
    ): Promise<OrderRequest> {
      const now = new Date().toISOString();
      const orderNumber = `BC-CMD-${String(data.orders.length + 101).padStart(4, '0')}`;
      const created: OrderRequest = {
        ...input,
        id: `ord-${crypto.randomUUID()}`,
        orderNumber,
        createdAt: now,
        status: 'nouvelle',
      };
      data.orders.unshift(created);
      persist();
      return created;
    },

    async updateOrderStatus(id: string, status: OrderStatus): Promise<OrderRequest | null> {
      const order = data.orders.find((o) => o.id === id);
      if (!order) return null;
      order.status = status;
      persist();
      return order;
    },

    async createCustomOrder(
      input: Omit<CustomCreationRequest, 'id' | 'referenceNumber' | 'createdAt' | 'status'>
    ): Promise<CustomCreationRequest> {
      const now = new Date().toISOString();
      const referenceNumber = `BC-SUR-${String(data.customOrders.length + 101).padStart(4, '0')}`;
      const created: CustomCreationRequest = {
        ...input,
        id: `cus-${crypto.randomUUID()}`,
        referenceNumber,
        createdAt: now,
        status: 'nouvelle',
      };
      data.customOrders.unshift(created);
      persist();
      return created;
    },

    async updateCustomOrderStatus(
      id: string,
      status: OrderStatus
    ): Promise<CustomCreationRequest | null> {
      const item = data.customOrders.find((o) => o.id === id);
      if (!item) return null;
      item.status = status;
      persist();
      return item;
    },

    async createAppointment(
      input: Omit<AppointmentRequest, 'id' | 'referenceNumber' | 'createdAt' | 'status'>
    ): Promise<AppointmentRequest> {
      const now = new Date().toISOString();
      const referenceNumber = `BC-RDV-${String(data.appointments.length + 101).padStart(4, '0')}`;
      const created: AppointmentRequest = {
        ...input,
        id: `rdv-${crypto.randomUUID()}`,
        referenceNumber,
        createdAt: now,
        status: 'en_attente',
      };
      data.appointments.unshift(created);
      persist();
      return created;
    },

    async updateAppointmentStatus(
      id: string,
      status: AppointmentRequest['status']
    ): Promise<AppointmentRequest | null> {
      const rdv = data.appointments.find((a) => a.id === id);
      if (!rdv) return null;
      rdv.status = status;
      persist();
      return rdv;
    },

    async createMessage(
      input: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>
    ): Promise<ContactMessage> {
      const created: ContactMessage = {
        ...input,
        id: `msg-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString(),
        status: 'nouveau',
      };
      data.messages.unshift(created);
      persist();
      return created;
    },

    async updateMessageStatus(
      id: string,
      status: ContactMessage['status']
    ): Promise<ContactMessage | null> {
      const msg = data.messages.find((m) => m.id === id);
      if (!msg) return null;
      msg.status = status;
      persist();
      return msg;
    },

    async resetDemoData(): Promise<AdminStudioData> {
      const savedHash = data.adminCredentialHash;
      data = {
        ...createInitialStore(),
        adminCredentialHash: savedHash,
      };
      persist();
      return {
        config: sanitizePublicConfig(data.config),
        categories: data.categories,
        services: data.services,
        products: data.products,
        projects: data.projects,
        testimonials: data.testimonials,
        orders: data.orders,
        customOrders: data.customOrders,
        appointments: data.appointments,
        messages: data.messages,
      };
    },
  };
}
