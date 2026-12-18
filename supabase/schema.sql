-- BOB COUTURE — Schéma Supabase PostgreSQL, Triggers & Politiques RLS (Script idempotent)

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. LISTE DES ADMINISTRATEURS & FONCTION DE VÉRIFICATION
-- ============================================================================

-- Table protégée par RLS sans aucune politique : modifiable uniquement depuis
-- le tableau de bord Supabase (SQL Editor / Table Editor).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.admins enable row level security;

-- Table privée réservée au serveur Express (service_role) :
-- RLS activé sans aucune politique => inaccessible aux clients anon / authenticated.
create table if not exists public.server_admin_credentials (
  id text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.server_admin_credentials enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================================
-- 2. TABLES DE CONTENU PUBLIC & CATALOGUE
-- ============================================================================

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
  featured boolean not null default false,
  published boolean not null default true
);

alter table public.services
  add column if not exists published boolean not null default true;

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

-- ============================================================================
-- 3. TABLES DE DEMANDES CLIENTS (AVEC CONTRAINTES DE LONGUEUR)
-- ============================================================================

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique check (char_length(order_number) between 3 and 40),
  created_at timestamptz not null default now(),
  status text not null default 'nouvelle' check (status in ('nouvelle', 'en_cours', 'confirmee', 'annulee')),
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 120),
  customer_phone text not null check (char_length(btrim(customer_phone)) between 6 and 40),
  customer_email text check (customer_email is null or char_length(customer_email) <= 160),
  delivery_address text check (delivery_address is null or char_length(delivery_address) <= 300),
  notes text check (notes is null or char_length(notes) <= 600),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 50),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  total_label text check (total_label is null or char_length(total_label) <= 40),
  currency text not null default 'FCFA' check (char_length(currency) between 1 and 10),
  source text not null default 'whatsapp' check (source in ('whatsapp', 'devis', 'boutique'))
);

alter table public.orders
  add column if not exists total_label text;

create table if not exists public.custom_orders (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique check (char_length(reference_number) between 3 and 40),
  created_at timestamptz not null default now(),
  status text not null default 'nouvelle' check (status in ('nouvelle', 'en_cours', 'confirmee', 'annulee')),
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 120),
  customer_phone text not null check (char_length(btrim(customer_phone)) between 6 and 40),
  garment_category text not null check (char_length(btrim(garment_category)) between 2 and 80),
  event_type text not null check (char_length(btrim(event_type)) between 2 and 80),
  measurements text check (measurements is null or char_length(measurements) <= 400),
  description text not null check (char_length(btrim(description)) between 5 and 2000),
  desired_date text check (desired_date is null or char_length(desired_date) <= 60),
  reference_image_url text check (reference_image_url is null or char_length(reference_image_url) <= 3000000)
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique check (char_length(reference_number) between 3 and 40),
  created_at timestamptz not null default now(),
  status text not null default 'en_attente' check (status in ('en_attente', 'confirme', 'termine', 'annule')),
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 120),
  customer_phone text not null check (char_length(btrim(customer_phone)) between 6 and 40),
  preferred_date text not null check (char_length(btrim(preferred_date)) between 4 and 80),
  service_type text not null check (char_length(btrim(service_type)) between 2 and 120),
  notes text check (notes is null or char_length(notes) <= 1000)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  email text not null check (char_length(btrim(email)) between 5 and 160),
  phone text not null default '' check (char_length(phone) <= 40),
  subject text not null check (char_length(btrim(subject)) between 2 and 160),
  message text not null check (char_length(btrim(message)) between 5 and 2000),
  status text not null default 'nouveau' check (status in ('nouveau', 'traite'))
);

-- ============================================================================
-- 4. TRIGGER SERVEUR : RECALCUL DES PRIX & DU TOTAL DES COMMANDES
-- ============================================================================

create or replace function public.recalculate_order_totals()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_elem jsonb;
  v_new_items jsonb := '[]'::jsonb;
  v_product_id text;
  v_product_name text;
  v_raw_price numeric(12, 2);
  v_raw_promo numeric(12, 2);
  v_unit_price numeric(12, 2);
  v_qty integer;
  v_total numeric(12, 2) := 0;
  v_has_quote boolean := false;
  v_found boolean;
begin
  if new.items is null or jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) = 0 then
    raise exception 'La commande doit contenir au moins une création valide.';
  end if;

  if coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), auth.role()) <> 'service_role'
     and not public.is_admin() then
    new.status := 'nouvelle';
  end if;

  for v_elem in select value from jsonb_array_elements(new.items)
  loop
    v_product_id := coalesce(btrim(v_elem->>'productId'), '');
    v_qty := greatest(1, least(99, coalesce((v_elem->>'quantity')::integer, 1)));

    select
      true,
      p.name,
      p.price,
      p.promo_price
    into
      v_found,
      v_product_name,
      v_raw_price,
      v_raw_promo
    from public.products p
    where p.id = v_product_id
      and p.published = true
    limit 1;

    if not coalesce(v_found, false) then
      raise exception 'Création introuvable : %', v_product_id;
    end if;

    if v_raw_promo is null and v_raw_price is null then
      v_unit_price := 0;
      v_has_quote := true;
    else
      v_unit_price := greatest(0, coalesce(v_raw_promo, v_raw_price, 0));
    end if;

    v_total := v_total + (v_unit_price * v_qty);

    v_new_items := v_new_items || jsonb_build_array(
      jsonb_strip_nulls(
        jsonb_build_object(
          'productId', v_product_id,
          'productName', v_product_name,
          'quantity', v_qty,
          'unitPrice', v_unit_price,
          'selectedSize', nullif(left(btrim(coalesce(v_elem->>'selectedSize', '')), 40), ''),
          'selectedColor', nullif(left(btrim(coalesce(v_elem->>'selectedColor', '')), 60), '')
        )
      )
    );
  end loop;

  new.items := v_new_items;
  new.total_amount := v_total;
  new.total_label := case when v_has_quote or v_total = 0 then 'sur devis' else null end;
  return new;
end;
$$;

drop trigger if exists trg_recalculate_order_totals on public.orders;
create trigger trg_recalculate_order_totals
  before insert on public.orders
  for each row
  execute function public.recalculate_order_totals();

-- ============================================================================
-- 5. ACTIVATION RLS & POLITIQUES DE SÉCURITÉ
-- ============================================================================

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

-- Lecture publique (contenu publié uniquement pour créations, services, galerie et avis)
drop policy if exists "Public read site_configs" on public.site_configs;
create policy "Public read site_configs"
  on public.site_configs for select
  using (true);

drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories"
  on public.categories for select
  using (true);

drop policy if exists "Public read services" on public.services;
drop policy if exists "Public read published services" on public.services;
create policy "Public read published services"
  on public.services for select
  using (published = true or public.is_admin());

drop policy if exists "Public read published products" on public.products;
create policy "Public read published products"
  on public.products for select
  using (published = true or public.is_admin());

drop policy if exists "Public read published gallery" on public.portfolio_projects;
create policy "Public read published gallery"
  on public.portfolio_projects for select
  using (published = true or public.is_admin());

drop policy if exists "Public read published testimonials" on public.testimonials;
create policy "Public read published testimonials"
  on public.testimonials for select
  using (published = true or public.is_admin());

-- Écriture / gestion catalogue & contenus réservée exclusivement aux administrateurs
drop policy if exists "Admin full access site_configs" on public.site_configs;
create policy "Admin full access site_configs"
  on public.site_configs for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin full access categories" on public.categories;
create policy "Admin full access categories"
  on public.categories for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin full access services" on public.services;
create policy "Admin full access services"
  on public.services for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin full access products" on public.products;
create policy "Admin full access products"
  on public.products for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin full access gallery" on public.portfolio_projects;
create policy "Admin full access gallery"
  on public.portfolio_projects for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin full access testimonials" on public.testimonials;
create policy "Admin full access testimonials"
  on public.testimonials for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Insertion visiteurs (anon) avec validation de longueur sur chaque champ ;
-- lecture / modification / suppression strictement réservées aux administrateurs.
drop policy if exists "Public insert orders" on public.orders;
create policy "Public insert orders"
  on public.orders for insert to anon, authenticated
  with check (
    status = 'nouvelle'
    and char_length(btrim(order_number)) between 3 and 40
    and char_length(btrim(customer_name)) between 2 and 120
    and char_length(btrim(customer_phone)) between 6 and 40
    and (customer_email is null or char_length(customer_email) <= 160)
    and (delivery_address is null or char_length(delivery_address) <= 300)
    and (notes is null or char_length(notes) <= 600)
    and jsonb_typeof(items) = 'array'
    and jsonb_array_length(items) between 1 and 50
    and char_length(currency) between 1 and 10
    and source in ('whatsapp', 'devis', 'boutique')
  );

drop policy if exists "Admin full access orders" on public.orders;
drop policy if exists "Admin read orders" on public.orders;
create policy "Admin read orders"
  on public.orders for select to authenticated
  using (public.is_admin());

drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders"
  on public.orders for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin delete orders" on public.orders;
create policy "Admin delete orders"
  on public.orders for delete to authenticated
  using (public.is_admin());

drop policy if exists "Public insert custom_orders" on public.custom_orders;
create policy "Public insert custom_orders"
  on public.custom_orders for insert to anon, authenticated
  with check (
    status = 'nouvelle'
    and char_length(btrim(reference_number)) between 3 and 40
    and char_length(btrim(customer_name)) between 2 and 120
    and char_length(btrim(customer_phone)) between 6 and 40
    and char_length(btrim(garment_category)) between 2 and 80
    and char_length(btrim(event_type)) between 2 and 80
    and (measurements is null or char_length(measurements) <= 400)
    and char_length(btrim(description)) between 5 and 2000
    and (desired_date is null or char_length(desired_date) <= 60)
    and (reference_image_url is null or char_length(reference_image_url) <= 3000000)
  );

drop policy if exists "Admin full access custom_orders" on public.custom_orders;
drop policy if exists "Admin read custom_orders" on public.custom_orders;
create policy "Admin read custom_orders"
  on public.custom_orders for select to authenticated
  using (public.is_admin());

drop policy if exists "Admin update custom_orders" on public.custom_orders;
create policy "Admin update custom_orders"
  on public.custom_orders for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin delete custom_orders" on public.custom_orders;
create policy "Admin delete custom_orders"
  on public.custom_orders for delete to authenticated
  using (public.is_admin());

drop policy if exists "Public insert appointments" on public.appointments;
create policy "Public insert appointments"
  on public.appointments for insert to anon, authenticated
  with check (
    status = 'en_attente'
    and char_length(btrim(reference_number)) between 3 and 40
    and char_length(btrim(customer_name)) between 2 and 120
    and char_length(btrim(customer_phone)) between 6 and 40
    and char_length(btrim(preferred_date)) between 4 and 80
    and char_length(btrim(service_type)) between 2 and 120
    and (notes is null or char_length(notes) <= 1000)
  );

drop policy if exists "Admin full access appointments" on public.appointments;
drop policy if exists "Admin read appointments" on public.appointments;
create policy "Admin read appointments"
  on public.appointments for select to authenticated
  using (public.is_admin());

drop policy if exists "Admin update appointments" on public.appointments;
create policy "Admin update appointments"
  on public.appointments for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin delete appointments" on public.appointments;
create policy "Admin delete appointments"
  on public.appointments for delete to authenticated
  using (public.is_admin());

drop policy if exists "Public insert contact_messages" on public.contact_messages;
create policy "Public insert contact_messages"
  on public.contact_messages for insert to anon, authenticated
  with check (
    status = 'nouveau'
    and char_length(btrim(name)) between 2 and 120
    and char_length(btrim(email)) between 5 and 160
    and char_length(phone) <= 40
    and char_length(btrim(subject)) between 2 and 160
    and char_length(btrim(message)) between 5 and 2000
  );

drop policy if exists "Admin full access contact_messages" on public.contact_messages;
drop policy if exists "Admin read contact_messages" on public.contact_messages;
create policy "Admin read contact_messages"
  on public.contact_messages for select to authenticated
  using (public.is_admin());

drop policy if exists "Admin update contact_messages" on public.contact_messages;
create policy "Admin update contact_messages"
  on public.contact_messages for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin delete contact_messages" on public.contact_messages;
create policy "Admin delete contact_messages"
  on public.contact_messages for delete to authenticated
  using (public.is_admin());

-- ============================================================================
-- 6. STOCKAGE IMAGES (BUCKET 5 MO MAX, WEBP / JPEG / PNG UNIQUEMENT, SANS SVG)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bob-couture-media',
  'bob-couture-media',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read bob-couture-media" on storage.objects;
create policy "Public read bob-couture-media"
  on storage.objects for select
  using (bucket_id = 'bob-couture-media');

drop policy if exists "Admin upload bob-couture-media" on storage.objects;
create policy "Admin upload bob-couture-media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'bob-couture-media'
    and public.is_admin()
  );

drop policy if exists "Admin update bob-couture-media" on storage.objects;
create policy "Admin update bob-couture-media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'bob-couture-media'
    and public.is_admin()
  )
  with check (
    bucket_id = 'bob-couture-media'
    and public.is_admin()
  );

drop policy if exists "Admin delete bob-couture-media" on storage.objects;
create policy "Admin delete bob-couture-media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'bob-couture-media'
    and public.is_admin()
  );
