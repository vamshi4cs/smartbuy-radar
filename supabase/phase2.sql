-- SmartBuy Radar Phase 2: affiliate operations, price review queue and revenue analytics.
-- Run AFTER schema.sql in Supabase SQL Editor. Safe to re-run.

create table if not exists public.affiliate_programs (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 network text not null,
 programme_url text,
 status text not null default 'researching' check(status in ('researching','applied','approved','rejected','paused')),
 tracking_id text,
 notes text not null default '',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.price_update_tasks (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 current_price_id uuid references public.product_prices(id) on delete set null,
 proposed_amount numeric(12,2) check(proposed_amount is null or proposed_amount >= 0),
 proposed_seller text,
 source_url text,
 status text not null default 'due' check(status in ('due','submitted','verified','rejected')),
 due_at timestamptz not null default now(),
 submitted_by uuid references auth.users(id) on delete set null,
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 notes text not null default '',
 created_at timestamptz not null default now()
);
create index if not exists price_update_tasks_due_idx on public.price_update_tasks(status,due_at);

create table if not exists public.conversion_events (
 id uuid primary key default gen_random_uuid(),
 affiliate_link_id uuid references public.affiliate_links(id) on delete set null,
 product_id uuid references public.products(id) on delete set null,
 retailer text not null,
 order_reference text,
 order_amount numeric(12,2) not null default 0 check(order_amount >= 0),
 commission_amount numeric(12,2) not null default 0 check(commission_amount >= 0),
 currency text not null default 'INR' check(currency='INR'),
 conversion_status text not null default 'pending' check(conversion_status in ('pending','approved','reversed')),
 converted_at timestamptz not null default now(),
 imported_at timestamptz not null default now(),
 import_notes text not null default ''
);
create index if not exists conversion_events_date_idx on public.conversion_events(converted_at desc);
create index if not exists conversion_events_status_idx on public.conversion_events(conversion_status);

alter table public.affiliate_programs enable row level security;
alter table public.price_update_tasks enable row level security;
alter table public.conversion_events enable row level security;

drop policy if exists "admins manage affiliate programs" on public.affiliate_programs;
create policy "admins manage affiliate programs" on public.affiliate_programs for all to authenticated using(public.is_smartbuy_admin()) with check(public.is_smartbuy_admin());

drop policy if exists "admins manage price update tasks" on public.price_update_tasks;
create policy "admins manage price update tasks" on public.price_update_tasks for all to authenticated using(public.is_smartbuy_admin()) with check(public.is_smartbuy_admin());

drop policy if exists "admins manage conversion events" on public.conversion_events;
create policy "admins manage conversion events" on public.conversion_events for all to authenticated using(public.is_smartbuy_admin()) with check(public.is_smartbuy_admin());

-- Queue due product checks weekly. This creates review tasks only; it does not scrape retailer sites or auto-change prices.
insert into public.price_update_tasks(product_id,current_price_id,due_at)
select p.id,pr.id,now()
from public.products p
left join lateral (
 select id from public.product_prices where product_id=p.id and is_current order by checked_at desc limit 1
) pr on true
where p.status='approved'
and not exists(select 1 from public.price_update_tasks t where t.product_id=p.id and t.status in ('due','submitted') and t.due_at>now()-interval '7 days');

-- After a task is checked by a human, add a new product_prices row and mark the task verified.
-- Import conversion reports from affiliate network dashboards only; never fabricate conversions.
