-- Premium Web Studio — Schéma Supabase PostgreSQL & Politiques RLS
-- Exécuter ce script dans l'éditeur SQL de votre projet Supabase pour activer la persistance cloud.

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
  category_id text references public.categories(id) on delete set null,
  category_name text not null,
  price numeric(12, 2) not null check (price >= 0),
  promo_price numeric(12, 2) check (promo_price is null or promo_price >= 0),
  currency text not null default '€',
  stock integer not null default 0 check (stock >= 0),
  short_description text not null,
  description text not null,
  materials text,
  dimensions text,
  image_url text not null,
  featured boolean not null default false,
  in_stock boolean not null default true
);

create table if not exists public.portfolio_projects (
  id text primary key,
  slug text not null unique,
  title text not null,
  category_id text references public.categories(id) on delete set null,
  category_name text not null,
  client_name text not null,
  location text not null,
  completion_date text not null,
  summary text not null,
  challenge text not null,
  solution text not null,
  results jsonb not null default '[]'::jsonb,
  image_url text not null,
  featured boolean not null default false
);

create table if not exists public.testimonials (
  id text primary key,
  author_name text not null,
  author_role text not null,
  company text not null,
  quote text not null,
  outcome text not null,
  is_demo_notice boolean not null default true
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
  currency text not null default '€',
  source text not null default 'whatsapp' check (source in ('whatsapp', 'devis', 'boutique'))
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

-- Activation Row Level Security (RLS)
alter table public.site_configs enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.products enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.testimonials enable row level security;
alter table public.orders enable row level security;
alter table public.contact_messages enable row level security;

-- Lecture publique uniquement sur les contenus vitrines
create policy "Public read site_configs" on public.site_configs for select using (true);
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read services" on public.services for select using (true);
create policy "Public read products" on public.products for select using (true);
create policy "Public read portfolio_projects" on public.portfolio_projects for select using (true);
create policy "Public read testimonials" on public.testimonials for select using (true);

-- Soumission publique sécurisée des commandes et messages (pas de lecture publique des données clients)
create policy "Public insert orders" on public.orders for insert with check (true);
create policy "Public insert contact_messages" on public.contact_messages for insert with check (true);

-- Accès complet réservé aux administrateurs authentifiés (claim JWT role = 'admin' ou authenticated selon votre politique)
create policy "Admin full access site_configs" on public.site_configs for all to authenticated using (true) with check (true);
create policy "Admin full access categories" on public.categories for all to authenticated using (true) with check (true);
create policy "Admin full access services" on public.services for all to authenticated using (true) with check (true);
create policy "Admin full access products" on public.products for all to authenticated using (true) with check (true);
create policy "Admin full access portfolio_projects" on public.portfolio_projects for all to authenticated using (true) with check (true);
create policy "Admin full access testimonials" on public.testimonials for all to authenticated using (true) with check (true);
create policy "Admin full access orders" on public.orders for all to authenticated using (true) with check (true);
create policy "Admin full access contact_messages" on public.contact_messages for all to authenticated using (true) with check (true);
