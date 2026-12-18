-- BOB COUTURE — Schéma Supabase PostgreSQL & Politiques RLS

create extension if not exists "pgcrypto";

create table if not exists public.site_configs (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  type text not null check (type in ('product', 'portfolio')),
  description text default ''
);

create table if not exists public.services (
  id text primary key,
  number text not null,
  title text not null,
  category text not null,
  summary text not null,
  description text not null,
  deliverables jsonb not null default '[]'::jsonb,
  price_label text,
  duration text,
  image_url text,
  featured boolean not null default false
);

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  sku text not null,
  name text not null,
  collection text not null check (collection in ('homme', 'femme', 'enfant', 'special')),
  category_id text references public.categories(id) on delete set null,
  category_name text not null,
  price numeric(12, 2) check (price is null or price >= 0),
  promo_price numeric(12, 2) check (promo_price is null or promo_price >= 0),
  currency text not null default 'FCFA',
  availability text not null default 'sur_commande' check (availability in ('disponible', 'sur_commande', 'indisponible')),
  stock integer not null default 0 check (stock >= 0),
  sizes jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  fabrics jsonb not null default '[]'::jsonb,
  customizable boolean not null default true,
  published boolean not null default true,
  short_description text not null,
  description text not null,
  image_url text not null,
  featured boolean not null default false
);

create table if not exists public.portfolio_projects (
  id text primary key,
  slug text not null unique,
  title text not null,
  collection text not null check (collection in ('homme', 'femme', 'enfant', 'special')),
  media_type text not null,
  category_id text references public.categories(id) on delete set null,
  category_name text not null,
  caption text not null,
  fabrics_used text not null,
  completion_date text not null,
  summary text not null,
  details text not null,
  image_url text not null,
  is_demo_visual boolean not null default true,
  published boolean not null default true,
  featured boolean not null default false
);

create table if not exists public.testimonials (
  id text primary key,
  author_name text not null,
  author_role text not null,
  occasion text not null default '',
  quote text not null,
  published boolean not null default true
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'nouvelle' check (status in ('nouvelle', 'en_cours', 'confirmee', 'annulee')),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text,
  notes text,
  items jsonb not null,
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  currency text not null default 'FCFA',
  source text not null default 'whatsapp' check (source in ('whatsapp', 'devis', 'boutique'))
);

create table if not exists public.custom_orders (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'nouvelle' check (status in ('nouvelle', 'en_cours', 'confirmee', 'annulee')),
  customer_name text not null,
  customer_phone text not null,
  garment_category text not null,
  event_type text not null,
  measurements text,
  description text not null,
  desired_date text,
  reference_image_url text
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'en_attente' check (status in ('en_attente', 'confirme', 'termine', 'annule')),
  customer_name text not null,
  customer_phone text not null,
  preferred_date text not null,
  service_type text not null,
  notes text
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  message text not null,
  status text not null default 'nouveau' check (status in ('nouveau', 'traite'))
);

alter table public.site_configs enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.products enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.testimonials enable row level security;
alter table public.orders enable row level security;
alter table public.custom_orders enable row level security;
alter table public.appointments enable row level security;
alter table public.contact_messages enable row level security;

create policy "Public read site_configs" on public.site_configs for select using (true);
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read services" on public.services for select using (true);
create policy "Public read published products" on public.products for select using (published = true);
create policy "Public read published gallery" on public.portfolio_projects for select using (published = true);
create policy "Public read published testimonials" on public.testimonials for select using (published = true);

create policy "Public insert orders" on public.orders for insert with check (true);
create policy "Public insert custom_orders" on public.custom_orders for insert with check (true);
create policy "Public insert appointments" on public.appointments for insert with check (true);
create policy "Public insert contact_messages" on public.contact_messages for insert with check (true);

create policy "Admin full access site_configs" on public.site_configs for all to authenticated using (true) with check (true);
create policy "Admin full access categories" on public.categories for all to authenticated using (true) with check (true);
create policy "Admin full access services" on public.services for all to authenticated using (true) with check (true);
create policy "Admin full access products" on public.products for all to authenticated using (true) with check (true);
create policy "Admin full access gallery" on public.portfolio_projects for all to authenticated using (true) with check (true);
create policy "Admin full access testimonials" on public.testimonials for all to authenticated using (true) with check (true);
create policy "Admin full access orders" on public.orders for all to authenticated using (true) with check (true);
create policy "Admin full access custom_orders" on public.custom_orders for all to authenticated using (true) with check (true);
create policy "Admin full access appointments" on public.appointments for all to authenticated using (true) with check (true);
create policy "Admin full access contact_messages" on public.contact_messages for all to authenticated using (true) with check (true);
