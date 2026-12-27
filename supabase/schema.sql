-- SmartBuy Radar database schema
-- Run this file in Supabase SQL Editor after creating the project.
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE where practical.

create extension if not exists pgcrypto;

create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name_en text not null,
  name_te text not null,
  name_hi text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.categories (id,slug,name_en,name_te,name_hi,sort_order) values
 ('electronics','electronics','Electronics','ఎలక్ట్రానిక్స్','इलेक्ट्रॉनिक्स',1),
 ('home-kitchen','home-kitchen','Home & Kitchen','హోమ్ & కిచెన్','होम और किचन',2),
 ('smart-home','smart-home','Smart home','స్మార్ట్ హోమ్','स्मार्ट होम',3),
 ('personal-care','personal-care','Personal care','పర్సనల్ కేర్','पर्सनल केयर',4),
 ('fashion-lifestyle','fashion-lifestyle','Fashion & Lifestyle','ఫ్యాషన్ & లైఫ్‌స్టైల్','फैशन और लाइफस्टाइल',5)
on conflict (id) do nothing;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner','admin','editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id text not null references public.categories(id),
  brand text,
  model text,
  image_url text,
  status text not null default 'draft' check (status in ('draft','pending_review','approved','rejected','archived')),
  featured boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_translations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  language text not null check (language in ('en','te','hi')),
  name text not null,
  short_description text not null default '',
  description text not null default '',
  pros jsonb not null default '[]'::jsonb,
  cons jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '{}'::jsonb,
  unique(product_id,language)
);

create table if not exists public.product_prices (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  seller text not null,
  source_url text,
  checked_at timestamptz not null default now(),
  checked_by uuid references auth.users(id) on delete set null,
  is_current boolean not null default true
);
create index if not exists product_prices_current_idx on public.product_prices(product_id, checked_at desc) where is_current;

create table if not exists public.affiliate_links (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  retailer text not null,
  url text not null,
  programme text,
  status text not null default 'pending' check (status in ('pending','approved','disabled')),
  disclosure_label text not null default 'Affiliate link',
  created_at timestamptz not null default now(),
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz
);

create table if not exists public.content_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id text references public.categories(id),
  status text not null default 'draft' check (status in ('draft','pending_review','published','archived')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.article_translations (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.content_articles(id) on delete cascade,
  language text not null check (language in ('en','te','hi')),
  title text not null,
  excerpt text not null default '',
  body_md text not null default '',
  unique(article_id,language)
);

create table if not exists public.click_events (
  id uuid primary key default gen_random_uuid(),
  affiliate_link_id uuid references public.affiliate_links(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  source_channel text,
  language text check (language in ('en','te','hi')),
  created_at timestamptz not null default now()
);
create index if not exists click_events_created_idx on public.click_events(created_at desc);
create index if not exists products_status_category_idx on public.products(status,category_id);

create or replace function public.is_smartbuy_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users au where au.user_id = auth.uid());
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists articles_touch_updated_at on public.content_articles;
create trigger articles_touch_updated_at before update on public.content_articles for each row execute function public.touch_updated_at();

alter table public.categories enable row level security;
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.product_translations enable row level security;
alter table public.product_prices enable row level security;
alter table public.affiliate_links enable row level security;
alter table public.content_articles enable row level security;
alter table public.article_translations enable row level security;
alter table public.click_events enable row level security;

-- Public read policies: visitors only see active categories and approved/published content.
drop policy if exists "public reads active categories" on public.categories;
create policy "public reads active categories" on public.categories for select to anon, authenticated using (is_active);
drop policy if exists "public reads approved products" on public.products;
create policy "public reads approved products" on public.products for select to anon, authenticated using (status = 'approved');
drop policy if exists "public reads translations for approved products" on public.product_translations;
create policy "public reads translations for approved products" on public.product_translations for select to anon, authenticated using (exists(select 1 from public.products p where p.id=product_id and p.status='approved'));
drop policy if exists "public reads current prices for approved products" on public.product_prices;
create policy "public reads current prices for approved products" on public.product_prices for select to anon, authenticated using (is_current and exists(select 1 from public.products p where p.id=product_id and p.status='approved'));
drop policy if exists "public reads approved affiliate links" on public.affiliate_links;
create policy "public reads approved affiliate links" on public.affiliate_links for select to anon, authenticated using (status='approved' and exists(select 1 from public.products p where p.id=product_id and p.status='approved'));
drop policy if exists "public reads published articles" on public.content_articles;
create policy "public reads published articles" on public.content_articles for select to anon, authenticated using (status='published');
drop policy if exists "public reads published article translations" on public.article_translations;
create policy "public reads published article translations" on public.article_translations for select to anon, authenticated using (exists(select 1 from public.content_articles a where a.id=article_id and a.status='published'));

-- Admin-only data access and writes.
drop policy if exists "admins read admin roster" on public.admin_users;
create policy "admins read admin roster" on public.admin_users for select to authenticated using (public.is_smartbuy_admin());
drop policy if exists "admins manage categories" on public.categories;
create policy "admins manage categories" on public.categories for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins manage product translations" on public.product_translations;
create policy "admins manage product translations" on public.product_translations for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins manage prices" on public.product_prices;
create policy "admins manage prices" on public.product_prices for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins manage affiliate links" on public.affiliate_links;
create policy "admins manage affiliate links" on public.affiliate_links for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins manage articles" on public.content_articles;
create policy "admins manage articles" on public.content_articles for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins manage article translations" on public.article_translations;
create policy "admins manage article translations" on public.article_translations for all to authenticated using (public.is_smartbuy_admin()) with check (public.is_smartbuy_admin());
drop policy if exists "admins read click events" on public.click_events;
create policy "admins read click events" on public.click_events for select to authenticated using (public.is_smartbuy_admin());
drop policy if exists "public can record affiliate clicks" on public.click_events;
create policy "public can record affiliate clicks" on public.click_events for insert to anon, authenticated with check (
  (language is null or language in ('en','te','hi')) and
  (product_id is null or exists(select 1 from public.products p where p.id=product_id and p.status='approved')) and
  (affiliate_link_id is null or exists(select 1 from public.affiliate_links l where l.id=affiliate_link_id and l.status='approved'))
);

-- IMPORTANT: Bootstrap the first owner only after creating an Auth user.
-- Replace YOUR_AUTH_USER_UUID with the UUID from Authentication > Users, then run:
-- insert into public.admin_users(user_id,role) values ('YOUR_AUTH_USER_UUID','owner');
-- Never expose the Supabase service_role key in browser code or GitHub.
