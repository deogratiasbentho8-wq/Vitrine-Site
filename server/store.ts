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

export class StoreError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'StoreError';
    this.status = status;
  }
}

export interface PersistedStore extends AdminStudioData {
  adminCredentialHash: string | null;
}

export interface ImportLocalSummary {
  imported: {
    config: boolean;
    categories: number;
    services: number;
    products: number;
    projects: number;
    testimonials: number;
    orders: number;
    customOrders: number;
    appointments: number;
    messages: number;
  };
  skippedOrders?: number;
}

export function sanitizePublicConfig(cfg: SiteConfig): SiteConfig {
  const safeCopy = structuredClone(cfg) as SiteConfig & Record<string, unknown>;
  delete safeCopy.adminCredentialHash;
  delete safeCopy.sessionSecret;
  delete safeCopy.SESSION_SECRET;
  return safeCopy;
}

export interface Store {
  readonly mode: 'local-express' | 'supabase';
  init(): Promise<void>;

  // Admin credential hash (never stored in site_configs or public tables)
  getAdminCredentialHash(): Promise<string | null>;
  setAdminCredentialHash(hash: string): Promise<void>;

  // Aggregated reads
  getPublicData(): Promise<PublicStudioData>;
  getAdminData(): Promise<AdminStudioData>;

  // Config
  getConfig(): Promise<SiteConfig>;
  updateConfig(config: SiteConfig): Promise<SiteConfig>;

  // Categories
  getCategories(): Promise<CategoryItem[]>;
  createCategory(category: CategoryItem): Promise<CategoryItem>;
  deleteCategory(id: string): Promise<boolean>;

  // Services
  getServices(): Promise<ServiceItem[]>;
  getServiceById(id: string): Promise<ServiceItem | null>;
  createService(service: ServiceItem): Promise<ServiceItem>;
  updateService(id: string, service: ServiceItem): Promise<ServiceItem | null>;
  deleteService(id: string): Promise<boolean>;

  // Products
  getProducts(options?: { publishedOnly?: boolean }): Promise<ProductItem[]>;
  getProductById(id: string): Promise<ProductItem | null>;
  createProduct(product: ProductItem): Promise<ProductItem>;
  updateProduct(id: string, product: ProductItem): Promise<ProductItem | null>;
  deleteProduct(id: string): Promise<boolean>;

  // Portfolio projects
  getProjects(options?: { publishedOnly?: boolean }): Promise<PortfolioProject[]>;
  getProjectById(id: string): Promise<PortfolioProject | null>;
  createProject(project: PortfolioProject): Promise<PortfolioProject>;
  updateProject(id: string, project: PortfolioProject): Promise<PortfolioProject | null>;
  deleteProject(id: string): Promise<boolean>;

  // Testimonials
  getTestimonials(options?: { publishedOnly?: boolean }): Promise<TestimonialItem[]>;
  getTestimonialById(id: string): Promise<TestimonialItem | null>;
  createTestimonial(testimonial: TestimonialItem): Promise<TestimonialItem>;
  updateTestimonial(id: string, testimonial: TestimonialItem): Promise<TestimonialItem | null>;
  deleteTestimonial(id: string): Promise<boolean>;

  // Customer requests & orders
  createOrder(
    input: Omit<OrderRequest, 'id' | 'orderNumber' | 'createdAt' | 'status'>
  ): Promise<OrderRequest>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<OrderRequest | null>;

  createCustomOrder(
    input: Omit<CustomCreationRequest, 'id' | 'referenceNumber' | 'createdAt' | 'status'>
  ): Promise<CustomCreationRequest>;
  updateCustomOrderStatus(id: string, status: OrderStatus): Promise<CustomCreationRequest | null>;

  createAppointment(
    input: Omit<AppointmentRequest, 'id' | 'referenceNumber' | 'createdAt' | 'status'>
  ): Promise<AppointmentRequest>;
  updateAppointmentStatus(
    id: string,
    status: AppointmentRequest['status']
  ): Promise<AppointmentRequest | null>;

  createMessage(
    input: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>
  ): Promise<ContactMessage>;
  updateMessageStatus(id: string, status: ContactMessage['status']): Promise<ContactMessage | null>;

  // Maintenance / migration
  resetDemoData(): Promise<AdminStudioData>;
  importLocalToSupabase?(): Promise<ImportLocalSummary>;
}
