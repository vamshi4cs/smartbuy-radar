-- SmartBuy Radar: PostgreSQL table privileges
-- Run in Supabase SQL Editor AFTER schema.sql and phase2.sql.
-- This does NOT disable RLS. RLS policies continue to control which rows
-- authenticated admins and public visitors may access.

grant usage on schema public to anon, authenticated;

-- Public catalogue reads (RLS limits rows to active/approved/published data).
grant select on table
  public.categories,
  public.products,
  public.product_translations,
  public.product_prices,
  public.affiliate_links,
  public.content_articles,
  public.article_translations
to anon;

-- Authenticated users need SQL privileges; RLS policies restrict these
-- operations to users present in public.admin_users.
grant select, insert, update, delete on table
  public.categories,
  public.products,
  public.product_translations,
  public.product_prices,
  public.affiliate_links,
  public.content_articles,
  public.article_translations,
  public.affiliate_programs,
  public.price_update_tasks,
  public.conversion_events
to authenticated;

-- Admin roster is readable only through its existing admin-only RLS policy.
grant select on table public.admin_users to authenticated;

-- Click tracking: public visitors may insert; admins may read.
grant insert on table public.click_events to anon, authenticated;
grant select on table public.click_events to authenticated;

-- Keep helper function callable by policies.
grant execute on function public.is_smartbuy_admin() to anon, authenticated;

-- Verification: expected grants should appear for authenticated.
select
  table_name,
  privilege_type
from information_schema.role_table_grants
where grantee = 'authenticated'
  and table_schema = 'public'
  and table_name in (
    'products',
    'product_translations',
    'product_prices',
    'affiliate_links',
    'admin_users'
  )
order by table_name, privilege_type;
