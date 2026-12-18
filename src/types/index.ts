export type TemplateTier = 'Starter' | 'Business' | 'Premium';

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
  linkedin?: string;
  facebook?: string;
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

export interface KeyFigure {
  value: string;
  label: string;
  context: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  initials: string;
}

export interface SiteConfig {
  id: string;
  templateTier: TemplateTier;
  sector: string;
  companyName: string;
  logoUrl: string;
  slogan: string;
  description: string;
  heroKicker: string;
  heroTitle: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroImageUrl: string;
  aboutImageUrl: string;
  aboutHistory: string;
  aboutMission: string;
  aboutVision: string;
  aboutValues: { title: string; description: string }[];
  keyFigures: KeyFigure[];
  theme: SiteTheme;
  contact: SiteContact;
  team: TeamMember[];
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
  categoryId: string;
  categoryName: string;
  price: number;
  promoPrice?: number | null;
  currency: string;
  stock: number;
  shortDescription: string;
  description: string;
  materials?: string;
  dimensions?: string;
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  categoryName: string;
  clientName: string;
  location: string;
  completionDate: string;
  summary: string;
  challenge: string;
  solution: string;
  results: string[];
  imageUrl: string;
  featured: boolean;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  outcome: string;
  isDemoNotice: boolean;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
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
  currency: string;
  source: 'whatsapp' | 'devis' | 'boutique';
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
  messages: ContactMessage[];
}

export interface AuthStatusResponse {
  authenticated: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  backendMode: 'local-express' | 'supabase';
}
