export type CollectionSlug = 'homme' | 'femme' | 'enfant' | 'special';

export type ProductAvailability = 'disponible' | 'sur_commande' | 'indisponible';

export interface SiteTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceColor: string;
  surfaceAltColor: string;
  textColor: string;
  mutedColor: string;
  displayFont: string;
  bodyFont: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  pinterest?: string;
  website?: string;
}

export interface SiteContact {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  country: string;
  hours: string;
  socialLinks: SocialLinks;
}

export interface CollectionOverview {
  slug: 'homme' | 'femme' | 'enfant';
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  imageUrl: string;
}

export interface FabricHighlight {
  id: string;
  name: string;
  origin: string;
  description: string;
}

export interface SiteConfig {
  id: string;
  sector: string;
  companyName: string;
  founderName: string;
  logoUrl: string;
  slogan: string;
  description: string;
  heroKicker: string;
  heroTitle: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  houseIntroTitle: string;
  houseIntroText: string;
  aboutImageUrl: string;
  stylistPhotoUrl?: string;
  aboutHistory: string;
  aboutVision: string;
  aboutApproach: string;
  aboutCraftsmanship: string;
  aboutAfricanCommitment: string;
  aboutValues: { title: string; description: string }[];
  collectionsOverview: CollectionOverview[];
  fabricHighlights: FabricHighlight[];
  theme: SiteTheme;
  contact: SiteContact;
  updatedAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  type: 'product' | 'portfolio';
  description?: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  deliverables: string[];
  priceLabel?: string;
  duration?: string;
  imageUrl?: string;
  featured: boolean;
}

export interface ProductItem {
  id: string;
  slug: string;
  sku: string;
  name: string;
  collection: CollectionSlug;
  categoryId: string;
  categoryName: string;
  price: number | null;
  promoPrice?: number | null;
  currency: string;
  availability: ProductAvailability;
  stock: number;
  sizes: string[];
  colors: string[];
  fabrics: string[];
  customizable: boolean;
  published: boolean;
  shortDescription: string;
  description: string;
  imageUrl: string;
  featured: boolean;
}

export type GalleryFilter = 'homme' | 'femme' | 'enfant' | 'special';

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  collection: GalleryFilter;
  mediaType: 'Création' | 'Shooting' | 'Tissu & Broderie' | 'Atelier' | 'Défilé' | 'Avant / Après';
  categoryId: string;
  categoryName: string;
  caption: string;
  fabricsUsed: string;
  completionDate: string;
  summary: string;
  details: string;
  imageUrl: string;
  isDemoVisual: boolean;
  published: boolean;
  featured: boolean;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  occasion: string;
  quote: string;
  published: boolean;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  selectedSize?: string;
  selectedColor?: string;
}

export type OrderStatus = 'nouvelle' | 'en_cours' | 'confirmee' | 'annulee';

export interface OrderRequest {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress?: string;
  notes?: string;
  items: OrderLineItem[];
  totalAmount: number;
  totalLabel?: string;
  currency: string;
  source: 'whatsapp' | 'devis' | 'boutique';
}

export interface CustomCreationRequest {
  id: string;
  referenceNumber: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  garmentCategory: string;
  eventType: string;
  measurements?: string;
  description: string;
  desiredDate?: string;
  referenceImageUrl?: string;
}

export interface AppointmentRequest {
  id: string;
  referenceNumber: string;
  createdAt: string;
  status: 'en_attente' | 'confirme' | 'termine' | 'annule';
  customerName: string;
  customerPhone: string;
  preferredDate: string;
  serviceType: string;
  notes?: string;
}

export interface ContactMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'nouveau' | 'traite';
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface PublicStudioData {
  config: SiteConfig;
  categories: CategoryItem[];
  services: ServiceItem[];
  products: ProductItem[];
  projects: PortfolioProject[];
  testimonials: TestimonialItem[];
}

export interface AdminStudioData extends PublicStudioData {
  orders: OrderRequest[];
  customOrders: CustomCreationRequest[];
  appointments: AppointmentRequest[];
  messages: ContactMessage[];
}

export interface AuthStatusResponse {
  authenticated: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  backendMode: 'local-express' | 'supabase';
  supabaseConfigured?: boolean;
  supabaseSchemaReady?: boolean;
  supabaseMissingTables?: string[];
}
